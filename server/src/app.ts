import compression from 'compression'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'

import env, { isProduction } from './config/env'
import routes from './routes'
import { errorHandler, notFoundHandler } from './middleware/errorHandler'

const app = express()
app.enable('trust proxy')

app.use(helmet())

const allowedOrigins = new Set(env.frontendOrigins)

const isAllowedOrigin = (origin?: string): boolean => {
  if (!origin) {
    // Non-browser clients (curl, Postman) won't send origin
    return true
  }

  if (allowedOrigins.has(origin)) {
    return true
  }

  if (!isProduction && origin.startsWith('http://localhost:')) {
    return true
  }

  if (origin.endsWith('.vercel.app')) {
    return true
  }

  return false
}

app.use(
  cors({
    origin: (origin, callback) => {
      if (isAllowedOrigin(origin)) {
        return callback(null, true)
      }

      return callback(new Error(`Origin ${origin} not allowed by CORS`))
    },
    credentials: true
  })
)
app.use(morgan(env.logFormat))
app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())
app.use(compression())

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() })
})

app.use('/api', routes)

app.use(notFoundHandler)
app.use(errorHandler)

export default app


