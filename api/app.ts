import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import articlesRoutes from './routes/articles.js'
import pinRoutes from './routes/pin.js'
import statsRoutes from './routes/stats.js'
import subscriptionsRoutes from './routes/subscriptions.js'
import authorsRoutes from './routes/authors.js'

dotenv.config()

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ extended: true, limit: '50mb' }))

app.use('/api/articles', articlesRoutes)
app.use('/api/pin', pinRoutes)
app.use('/api/stats', statsRoutes)
app.use('/api/subscriptions', subscriptionsRoutes)
app.use('/api/authors', authorsRoutes)

app.use(
  '/api/health',
  (req: Request, res: Response, next: NextFunction): void => {
    res.status(200).json({
      success: true,
      message: 'ok',
    })
  },
)

app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  res.status(500).json({
    success: false,
    error: 'Server internal error',
  })
})

app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'API not found',
  })
})

export default app
