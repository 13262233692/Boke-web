import { Router, type Request, type Response } from 'express'
import { getDb } from '../db.js'

const router = Router()

function mapArticle(row: any) {
  return {
    cid: row.cid,
    author: row.author,
    title: row.title,
    tags: row.tags ? JSON.parse(row.tags) : [],
    timestamp: row.timestamp,
    txHash: row.tx_hash,
    blockNumber: row.block_number,
    pinnedAt: row.pinned_at || null,
  }
}

router.get('/:address', (req: Request, res: Response): void => {
  try {
    const db = getDb()
    const address = req.params.address.toLowerCase()

    const author = db.prepare(
      'SELECT address, article_count, subscriber_count, last_active FROM authors WHERE address = ?'
    ).get(address) as { address: string; article_count: number; subscriber_count: number; last_active: number } | undefined

    if (!author) {
      res.json({ address, articleCount: 0, subscriberCount: 0, articles: [] })
      return
    }

    const rows = db.prepare(
      'SELECT cid, author, title, tags, timestamp, tx_hash, block_number, pinned_at FROM articles WHERE author = ? ORDER BY timestamp DESC'
    ).all(address)

    const articles = rows.map(mapArticle)
    res.json({
      address: author.address,
      articleCount: author.article_count,
      subscriberCount: author.subscriber_count,
      articles,
    })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch author' })
  }
})

export default router
