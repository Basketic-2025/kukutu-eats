import jwt, { type Secret, type SignOptions } from 'jsonwebtoken'

import type { UserRole } from '@kukuku/types'

import env from '../config/env'

export type AccessTokenPayload = {
  sub: string
  email: string
  role: UserRole
  type: 'access'
}

export type RefreshTokenPayload = {
  sub: string
  email: string
  role: UserRole
  jti: string
  type: 'refresh'
}

type AccessTokenInput = Omit<AccessTokenPayload, 'type'>
type RefreshTokenInput = Omit<RefreshTokenPayload, 'type'>

const accessTokenSecret: Secret = env.jwtSecret
const refreshTokenSecret: Secret = env.jwtRefreshSecret
const accessTokenOptions: SignOptions = {
  expiresIn: env.accessTokenTtl as NonNullable<SignOptions['expiresIn']>
}
const refreshTokenOptions: SignOptions = {
  expiresIn: env.refreshTokenTtl as NonNullable<SignOptions['expiresIn']>
}

export const signAccessToken = (payload: AccessTokenInput) => {
  const tokenPayload: AccessTokenPayload = { ...payload, type: 'access' }
  return jwt.sign(tokenPayload, accessTokenSecret, accessTokenOptions)
}

export const signRefreshToken = (payload: RefreshTokenInput) => {
  const tokenPayload: RefreshTokenPayload = { ...payload, type: 'refresh' }
  return jwt.sign(tokenPayload, refreshTokenSecret, refreshTokenOptions)
}

export const verifyAccessToken = (token: string): AccessTokenPayload => {
  const decoded = jwt.verify(token, accessTokenSecret)
  if (typeof decoded === 'string' || !('type' in decoded) || decoded.type !== 'access') {
    throw new Error('Invalid access token payload')
  }
  return decoded as AccessTokenPayload
}

export const verifyRefreshToken = (token: string): RefreshTokenPayload => {
  const decoded = jwt.verify(token, refreshTokenSecret)
  if (typeof decoded === 'string' || !('type' in decoded) || decoded.type !== 'refresh') {
    throw new Error('Invalid refresh token payload')
  }
  return decoded as RefreshTokenPayload
}
