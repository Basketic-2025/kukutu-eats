import dotenv from 'dotenv'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const packageRoot = path.resolve(__dirname, '..', '..')

const resolveFromRoot = (value: string) =>
  path.isAbsolute(value) ? path.resolve(value) : path.resolve(packageRoot, value)

const serverRoot = process.env.SERVER_ROOT ? resolveFromRoot(process.env.SERVER_ROOT) : packageRoot

const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 4000),
  jwtSecret: process.env.JWT_SECRET ?? 'dev-secret-change-me',
  jwtRefreshSecret:
    process.env.JWT_REFRESH_SECRET ?? process.env.JWT_SECRET ?? 'dev-refresh-secret-change-me',
  accessTokenTtl: process.env.JWT_ACCESS_TTL ?? '15m',
  refreshTokenTtl: process.env.JWT_REFRESH_TTL ?? '7d',
  refreshCookieName: process.env.REFRESH_COOKIE_NAME ?? 'kukuku_refresh',
  frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:5173',
  cookieSecure: process.env.COOKIE_SECURE
    ? process.env.COOKIE_SECURE === 'true'
    : (process.env.NODE_ENV ?? 'development') === 'production',
  cookieSameSite: (process.env.COOKIE_SAMESITE as 'lax' | 'strict' | 'none' | undefined) ?? 'lax',
  dataDir: process.env.DATA_DIR ? resolveFromRoot(process.env.DATA_DIR) : path.join(serverRoot, 'data'),
  logFormat: process.env.LOG_FORMAT ?? 'dev'
}

export const isProduction = env.nodeEnv === 'production'
export default env