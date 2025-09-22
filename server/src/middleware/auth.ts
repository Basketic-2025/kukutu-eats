import type { NextFunction, Request, Response } from 'express'

import { verifyAccessToken } from '../utils/jwt'
import { AppError } from '../utils/errors'
import { findUserById } from '../db'

const extractBearerToken = (req: Request): string | null => {
  const header = req.headers.authorization ?? req.headers.Authorization
  if (!header || Array.isArray(header)) {
    return null
  }
  const [scheme, token] = header.split(' ')
  if (scheme?.toLowerCase() !== 'bearer' || !token) {
    return null
  }
  return token
}

export const requireAuth = async (req: Request, _res: Response, next: NextFunction) => {
  try {
    const token = extractBearerToken(req)
    if (!token) {
      throw new AppError({ message: 'Unauthorized', status: 401, code: 'UNAUTHORIZED' })
    }
    const payload = verifyAccessToken(token)
    const user = await findUserById(payload.sub)
    if (!user) {
      throw new AppError({ message: 'Unauthorized', status: 401, code: 'UNAUTHORIZED' })
    }
    req.user = {
      id: user.id,
      email: user.email,
      role: user.role
    }
    next()
  } catch (error) {
    next(new AppError({ message: 'Unauthorized', status: 401, code: 'UNAUTHORIZED', details: error instanceof Error ? error.message : error }))
  }
}

export const optionalAuth = async (req: Request, res: Response, next: NextFunction) => {
  const token = extractBearerToken(req)
  if (!token) {
    return next()
  }
  try {
    const payload = verifyAccessToken(token)
    const user = await findUserById(payload.sub)
    if (user) {
      req.user = { id: user.id, email: user.email, role: user.role }
    }
  } catch (error) {
    // ignore errors for optional auth
  }
  next()
}

export const requireAdmin = (req: Request, _res: Response, next: NextFunction) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError({ message: 'Forbidden', status: 403, code: 'FORBIDDEN' }))
  }
  next()
}
