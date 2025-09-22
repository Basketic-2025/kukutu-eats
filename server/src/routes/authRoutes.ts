import { Router } from 'express'
import { createUserSchema, loginSchema } from '@kukuku/types'

import env from '../config/env'
import { authRateLimiter } from '../middleware/rateLimiters'
import { requireAuth } from '../middleware/auth'
import { durationToMs } from '../utils/time'
import { AppError } from '../utils/errors'
import { loginUser, logoutUser, refreshUserTokens, registerUser } from '../services/authService'

const router = Router()

const setRefreshCookie = (res: import('express').Response, token: string) => {
  res.cookie(env.refreshCookieName, token, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    maxAge: durationToMs(env.refreshTokenTtl)
  })
}

router.post('/signup', authRateLimiter, async (req, res, next) => {
  try {
    const data = createUserSchema.parse(req.body)
    const result = await registerUser(data)
    setRefreshCookie(res, result.tokens.refreshToken)
    res.status(201).json({
      user: result.user,
      accessToken: result.tokens.accessToken,
      expiresAt: result.tokens.expiresAt
    })
  } catch (error) {
    next(error)
  }
})

router.post('/login', authRateLimiter, async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body)
    const result = await loginUser(data)
    setRefreshCookie(res, result.tokens.refreshToken)
    res.status(200).json({
      user: result.user,
      accessToken: result.tokens.accessToken,
      expiresAt: result.tokens.expiresAt
    })
  } catch (error) {
    next(error)
  }
})

router.post('/logout', async (req, res, next) => {
  try {
    const token = req.cookies?.[env.refreshCookieName]
    if (token) {
      await logoutUser(token)
    }
    res.clearCookie(env.refreshCookieName, {
      httpOnly: true,
      secure: env.cookieSecure,
      sameSite: env.cookieSameSite
    })
    res.status(204).send()
  } catch (error) {
    next(error)
  }
})

router.post('/refresh', authRateLimiter, async (req, res, next) => {
  try {
    const token = req.cookies?.[env.refreshCookieName]
    if (!token) {
      throw new AppError({ message: 'Refresh token missing', status: 401, code: 'TOKEN_MISSING' })
    }
    const result = await refreshUserTokens(token)
    setRefreshCookie(res, result.tokens.refreshToken)
    res.status(200).json({
      user: result.user,
      accessToken: result.tokens.accessToken,
      expiresAt: result.tokens.expiresAt
    })
  } catch (error) {
    next(error)
  }
})

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user })
})

export default router
