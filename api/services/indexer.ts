import { ethers } from 'ethers'
import { BLOG_REGISTRY_ADDRESS, BLOG_REGISTRY_ABI } from '../../shared/contract.js'
import { getDb } from '../db.js'

const RPC_URL = process.env.SEPOLIA_RPC_URL || 'https://rpc.sepolia.org'

function handleArticlePublished(
  id: bigint,
  author: string,
  cid: string,
  title: string,
  txHash: string,
  blockNumber: number,
) {
  const db = getDb()

  const existing = db.prepare('SELECT cid FROM articles WHERE cid = ?').get(cid)
  if (existing) return

  const insertArticle = db.prepare(`
    INSERT INTO articles (cid, author, title, tags, timestamp, tx_hash, block_number)
    VALUES (?, ?, ?, '[]', ?, ?, ?)
  `)
  insertArticle.run(cid, author.toLowerCase(), title, Math.floor(Date.now() / 1000), txHash, blockNumber)

  const upsertAuthor = db.prepare(`
    INSERT INTO authors (address, article_count, subscriber_count, last_active)
    VALUES (?, 1, 0, ?)
    ON CONFLICT(address) DO UPDATE SET
      article_count = article_count + 1,
      last_active = ?
  `)
  upsertAuthor.run(author.toLowerCase(), Math.floor(Date.now() / 1000), Math.floor(Date.now() / 1000))
}

function handleSubscribed(subscriber: string, author: string, txHash: string, blockNumber: number) {
  const db = getDb()

  const insertSub = db.prepare(`
    INSERT OR IGNORE INTO subscriptions (subscriber, author, timestamp, tx_hash)
    VALUES (?, ?, ?, ?)
  `)
  const result = insertSub.run(subscriber.toLowerCase(), author.toLowerCase(), Math.floor(Date.now() / 1000), txHash)

  if (result.changes > 0) {
    const updateAuthor = db.prepare(`
      UPDATE authors SET subscriber_count = subscriber_count + 1 WHERE address = ?
    `)
    updateAuthor.run(author.toLowerCase())
  }
}

function handleUnsubscribed(subscriber: string, author: string) {
  const db = getDb()

  const deleteSub = db.prepare(`
    DELETE FROM subscriptions WHERE subscriber = ? AND author = ?
  `)
  const result = deleteSub.run(subscriber.toLowerCase(), author.toLowerCase())

  if (result.changes > 0) {
    const updateAuthor = db.prepare(`
      UPDATE authors SET subscriber_count = MAX(subscriber_count - 1, 0) WHERE address = ?
    `)
    updateAuthor.run(author.toLowerCase())
  }
}

async function syncHistoricalEvents(contract: ethers.Contract) {
  const db = getDb()
  const provider = contract.runner as ethers.JsonRpcProvider
  const latestBlock = await provider.getBlockNumber()

  const articleFilter = contract.filters.ArticlePublished()
  const subFilter = contract.filters.Subscribed()
  const unsubFilter = contract.filters.Unsubscribed()

  const chunkSize = 2000
  let fromBlock = 0

  while (fromBlock <= latestBlock) {
    const toBlock = Math.min(fromBlock + chunkSize - 1, latestBlock)

    try {
      const [articleEvents, subEvents, unsubEvents] = await Promise.all([
        contract.queryFilter(articleFilter, fromBlock, toBlock),
        contract.queryFilter(subFilter, fromBlock, toBlock),
        contract.queryFilter(unsubFilter, fromBlock, toBlock),
      ])

      const insertArticle = db.prepare(`
        INSERT OR IGNORE INTO articles (cid, author, title, tags, timestamp, tx_hash, block_number)
        VALUES (?, ?, ?, '[]', ?, ?, ?)
      `)
      const upsertAuthor = db.prepare(`
        INSERT INTO authors (address, article_count, subscriber_count, last_active)
        VALUES (?, 1, 0, ?)
        ON CONFLICT(address) DO UPDATE SET
          article_count = article_count + 1,
          last_active = ?
      `)

      for (const event of articleEvents) {
        if (!('args' in event) || !event.args) continue
        const args = event.args as unknown as [bigint, string, string, string]
        const txHash = event.transactionHash
        const blockNumber = event.blockNumber
        const [id, author, cid, title] = args
        insertArticle.run(cid, author.toLowerCase(), title, Math.floor(Date.now() / 1000), txHash, blockNumber)
        upsertAuthor.run(author.toLowerCase(), Math.floor(Date.now() / 1000), Math.floor(Date.now() / 1000))
      }

      const insertSub = db.prepare(`
        INSERT OR IGNORE INTO subscriptions (subscriber, author, timestamp, tx_hash)
        VALUES (?, ?, ?, ?)
      `)
      const incSubCount = db.prepare(`
        UPDATE authors SET subscriber_count = subscriber_count + 1 WHERE address = ?
      `)

      for (const event of subEvents) {
        if (!('args' in event) || !event.args) continue
        const args = event.args as unknown as [string, string]
        const [subscriber, author] = args
        const result = insertSub.run(subscriber.toLowerCase(), author.toLowerCase(), Math.floor(Date.now() / 1000), event.transactionHash)
        if (result.changes > 0) {
          incSubCount.run(author.toLowerCase())
        }
      }

      const deleteSub = db.prepare(`
        DELETE FROM subscriptions WHERE subscriber = ? AND author = ?
      `)
      const decSubCount = db.prepare(`
        UPDATE authors SET subscriber_count = MAX(subscriber_count - 1, 0) WHERE address = ?
      `)

      for (const event of unsubEvents) {
        if (!('args' in event) || !event.args) continue
        const args = event.args as unknown as [string, string]
        const [subscriber, author] = args
        const result = deleteSub.run(subscriber.toLowerCase(), author.toLowerCase())
        if (result.changes > 0) {
          decSubCount.run(author.toLowerCase())
        }
      }
    } catch (err) {
      console.error(`Error syncing blocks ${fromBlock}-${toBlock}:`, err)
    }

    fromBlock = toBlock + 1
  }

  console.log(`Historical sync completed up to block ${latestBlock}`)
}

export async function startIndexer() {
  if (!BLOG_REGISTRY_ADDRESS) {
    console.warn('CONTRACT_ADDRESS not set, indexer will not start')
    return
  }

  const provider = new ethers.JsonRpcProvider(RPC_URL)
  const contract = new ethers.Contract(BLOG_REGISTRY_ADDRESS, BLOG_REGISTRY_ABI, provider)

  console.log('Starting historical event sync...')
  await syncHistoricalEvents(contract)

  contract.on('ArticlePublished', (id, author, cid, title, event) => {
    handleArticlePublished(id, author, cid, title, event.log.transactionHash, event.log.blockNumber)
    console.log(`Indexed article: ${cid} by ${author}`)
  })

  contract.on('Subscribed', (subscriber, author, event) => {
    handleSubscribed(subscriber, author, event.log.transactionHash, event.log.blockNumber)
    console.log(`Indexed subscription: ${subscriber} -> ${author}`)
  })

  contract.on('Unsubscribed', (subscriber, author, event) => {
    handleUnsubscribed(subscriber, author)
    console.log(`Indexed unsubscription: ${subscriber} -x- ${author}`)
  })

  console.log('Indexer listening for new events...')
}
