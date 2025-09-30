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

const parseFrontendOrigins = (): string[] => {
  const origins = [] as string[]

  const envList = process.env.FRONTEND_URLS
    ?.split(',')
    .map((value) => value.trim())
    .filter((value): value is string => Boolean(value))

  if (envList?.length) {
    origins.push(...envList)
  }

  const single = process.env.FRONTEND_URL?.trim()
  if (single) {
    origins.unshift(single)
  }

  const unique = Array.from(new Set(origins))
  if (unique.length > 0) {
    return unique
  }

  return ['http://localhost:5173', 'http://localhost:5174']
}

const frontendOrigins = parseFrontendOrigins()

const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 4000),
  jwtSecret: process.env.JWT_SECRET ?? 'dev-secret-change-me',
  jwtRefreshSecret:
    process.env.JWT_REFRESH_SECRET ?? process.env.JWT_SECRET ?? 'dev-refresh-secret-change-me',
  accessTokenTtl: process.env.JWT_ACCESS_TTL ?? '15m',
  refreshTokenTtl: process.env.JWT_REFRESH_TTL ?? '7d',
  refreshCookieName: process.env.REFRESH_COOKIE_NAME ?? 'kukuku_refresh',
  frontendUrl: frontendOrigins[0],
  frontendOrigins,
  cookieSecure: process.env.COOKIE_SECURE
    ? process.env.COOKIE_SECURE === 'true'
    : (process.env.NODE_ENV ?? 'development') === 'production',
  cookieSameSite: (process.env.COOKIE_SAMESITE as 'lax' | 'strict' | 'none' | undefined) ?? 'lax',
  dataDir: process.env.DATA_DIR ? resolveFromRoot(process.env.DATA_DIR) : path.join(serverRoot, 'data'),
  logFormat: process.env.LOG_FORMAT ?? 'dev',
  supabaseUrl: process.env.SUPABASE_URL ?? 'https://tppoawrwexztrpyvqgti.supabase.co',
  supabaseKey: process.env.SUPABASE_ANON_KEY ?? 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRwcG9hd3J3ZXh6dHJweXZxZ3RpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkxOTE5MTksImV4cCI6MjA3NDc2NzkxOX0.pg004EJpK0msfjUN5iOXre_mrRtWYDaP1cLyByqeb1k'
}

export const isProduction = env.nodeEnv === 'production'
export default env
