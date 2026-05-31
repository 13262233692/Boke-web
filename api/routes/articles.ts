import { Router, type Request, type Response } from 'express'
import { getDb } from '../db.js'
import { fetchFromIPFS } from '../services/ipfs.js'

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
    content: row.content || null,
  }
}

router.get('/', (req: Request, res: Response): void => {
  try {
    const db = getDb()
    const page = Math.max(1, parseInt(req.query.page as string) || 1)
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20))
    const offset = (page - 1) * limit

    const total = (db.prepare('SELECT COUNT(*) as count FROM articles').get() as { count: number }).count
    const rows = db.prepare(
      'SELECT cid, author, title, tags, timestamp, tx_hash, block_number, pinned_at FROM articles ORDER BY timestamp DESC LIMIT ? OFFSET ?'
    ).all(limit, offset)

    const articles = rows.map(mapArticle)
    res.json({ articles, total, page })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch articles' })
  }
})

router.get('/search', (req: Request, res: Response): void => {
  try {
    const db = getDb()
    const q = req.query.q as string
    const tag = req.query.tag as string

    let rows: any[]

    if (q) {
      rows = db.prepare(
        "SELECT cid, author, title, tags, timestamp, tx_hash, block_number, pinned_at FROM articles WHERE title LIKE ? ORDER BY timestamp DESC"
      ).all(`%${q}%`)
    } else if (tag) {
      rows = db.prepare(
        "SELECT cid, author, title, tags, timestamp, tx_hash, block_number, pinned_at FROM articles WHERE tags LIKE ? ORDER BY timestamp DESC"
      ).all(`%"${tag}"%`)
    } else {
      rows = []
    }

    const articles = rows.map(mapArticle)
    res.json({ articles })
  } catch (error) {
    res.status(500).json({ error: 'Search failed' })
  }
})

router.get('/:cid', async (req: Request, res: Response): Promise<void> => {
  try {
    const db = getDb()
    const { cid } = req.params

    const cached = db.prepare(
      'SELECT * FROM articles WHERE cid = ?'
    ).get(cid) as any

    if (cached && cached.content) {
      res.json(mapArticle(cached))
      return
    }

    const content = await fetchFromIPFS(cid)

    if (cached) {
      db.prepare('UPDATE articles SET content = ? WHERE cid = ?').run(content, cid)
      cached.content = content
      res.json(mapArticle(cached))
    } else {
      res.status(404).json({ error: 'Article not found in index', cid, content })
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch article' })
  }
})

export default router
