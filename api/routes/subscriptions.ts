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

    const subscriptions = db.prepare(
      'SELECT author FROM subscriptions WHERE subscriber = ?'
    ).all(address) as { author: string }[]

    const authorList = subscriptions.map(s => s.author)

    if (authorList.length === 0) {
      res.json({ subscriptions: authorList, feed: [] })
      return
    }

    const placeholders = authorList.map(() => '?').join(',')
    const rows = db.prepare(
      `SELECT cid, author, title, tags, timestamp, tx_hash, block_number, pinned_at FROM articles WHERE author IN (${placeholders}) ORDER BY timestamp DESC`
    ).all(...authorList)

    const feed = rows.map(mapArticle)
    res.json({ subscriptions: authorList, feed })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch subscriptions' })
  }
})

export default router
