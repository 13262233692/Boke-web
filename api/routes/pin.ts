import { Router, type Request, type Response } from 'express'
import { getDb } from '../db.js'
import { uploadToIPFS, pinCID } from '../services/ipfs.js'

const router = Router()

router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { cid, content } = req.body

    let articleCid = cid

    if (!articleCid && content) {
      articleCid = await uploadToIPFS(content)
    }

    if (!articleCid) {
      res.status(400).json({ error: 'CID or content is required' })
      return
    }

    const db = getDb()

    db.prepare('INSERT OR IGNORE INTO pin_queue (cid, status) VALUES (?, ?)').run(articleCid, 'pending')

    const pinned = await pinCID(articleCid)

    if (pinned) {
      const now = Math.floor(Date.now() / 1000)
      db.prepare('UPDATE pin_queue SET status = ?, pinned_at = ? WHERE cid = ? AND status = ?').run('pinned', now, articleCid, 'pending')
      db.prepare('UPDATE articles SET pinned_at = ? WHERE cid = ?').run(now, articleCid)

      res.json({ success: true, cid: articleCid, pinnedAt: now })
    } else {
      res.json({ success: true, cid: articleCid, pinnedAt: null })
    }
  } catch (error) {
    res.status(500).json({ error: 'Pin request failed' })
  }
})

export default router
