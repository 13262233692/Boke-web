import { Router, type Request, type Response } from 'express'
import { getDb } from '../db.js'

const router = Router()

router.get('/', (_req: Request, res: Response): void => {
  try {
    const db = getDb()

    const totalArticles = ((db.prepare('SELECT COUNT(*) as count FROM articles').get()) as any).count
    const totalAuthors = ((db.prepare('SELECT COUNT(*) as count FROM authors').get()) as any).count
    const totalSubscriptions = ((db.prepare('SELECT COUNT(*) as count FROM subscriptions').get()) as any).count
    const pinnedCIDs = ((db.prepare("SELECT COUNT(*) as count FROM pin_queue WHERE status = 'pinned'").get()) as any).count

    res.json({ totalArticles, totalAuthors, totalSubscriptions, pinnedCIDs })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats' })
  }
})

export default router
