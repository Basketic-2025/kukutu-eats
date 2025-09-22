import type { CreateUserInput, LoginInput, User } from '@kukuku/types'
import { ulid } from 'ulid'

import {
  createRefreshToken,
  deleteRefreshToken,
  deleteRefreshTokenByHash,
  findRefreshTokenByHash,
  findUserByEmail,
  findUserById,
  listRefreshTokensByUser
} from '../db'
import { createUser } from '../db/repositories/userRepository'
import { AppError } from '../utils/errors'
import { hashPassword, sha256, verifyPassword } from '../utils/crypto'
import env from '../config/env'
import { addDuration } from '../utils/time'
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt'

const MAX_REFRESH_TOKENS_PER_USER = 5

export type SafeUser = Omit<User, 'passwordHash'>

const toSafeUser = (user: User): SafeUser => {
  const { passwordHash, ...safe } = user
  return safe
}

const pruneOldRefreshTokens = async (userId: string) => {
  const tokens = await listRefreshTokensByUser(userId)
  if (tokens.length <= MAX_REFRESH_TOKENS_PER_USER) {
    return
  }
  const sorted = [...tokens].sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  const overflow = sorted.slice(0, sorted.length - MAX_REFRESH_TOKENS_PER_USER)
  await Promise.all(overflow.map((token) => deleteRefreshToken(token.id)))
}

const issueTokens = async (user: User) => {
  const accessToken = signAccessToken({ sub: user.id, email: user.email, role: user.role })
  const jti = ulid()
  const refreshToken = signRefreshToken({ sub: user.id, email: user.email, role: user.role, jti })
  const expiresAt = addDuration(new Date(), env.refreshTokenTtl).toISOString()
  await createRefreshToken({ userId: user.id, tokenHash: sha256(refreshToken), expiresAt })
  await pruneOldRefreshTokens(user.id)
  return { accessToken, refreshToken, expiresAt }
}

export const registerUser = async (input: CreateUserInput) => {
  const duplicate = await findUserByEmail(input.email)
  if (duplicate) {
    throw new AppError({ message: 'Email already registered', status: 409, code: 'EMAIL_EXISTS' })
  }
  const passwordHash = await hashPassword(input.password)
  const user = await createUser({
    email: input.email,
    name: input.name,
    passwordHash
  })
  const tokens = await issueTokens(user)
  return { user: toSafeUser(user), tokens }
}

export const loginUser = async (input: LoginInput) => {
  const user = await findUserByEmail(input.email)
  if (!user) {
    throw new AppError({ message: 'Invalid credentials', status: 401, code: 'INVALID_CREDENTIALS' })
  }
  const isValid = await verifyPassword(input.password, user.passwordHash)
  if (!isValid) {
    throw new AppError({ message: 'Invalid credentials', status: 401, code: 'INVALID_CREDENTIALS' })
  }
  const tokens = await issueTokens(user)
  return { user: toSafeUser(user), tokens }
}

export const refreshUserTokens = async (refreshToken: string) => {
  const payload = verifyRefreshToken(refreshToken)
  const tokenHash = sha256(refreshToken)
  const stored = await findRefreshTokenByHash(tokenHash)
  if (!stored) {
    throw new AppError({ message: 'Refresh token not recognized', status: 401, code: 'TOKEN_REVOKED' })
  }
  if (stored.expiresAt < new Date().toISOString()) {
    await deleteRefreshTokenByHash(tokenHash)
    throw new AppError({ message: 'Refresh token expired', status: 401, code: 'TOKEN_EXPIRED' })
  }
  const user = await findUserById(payload.sub)
  if (!user) {
    await deleteRefreshTokenByHash(tokenHash)
    throw new AppError({ message: 'User no longer exists', status: 401, code: 'USER_NOT_FOUND' })
  }
  await deleteRefreshTokenByHash(tokenHash)
  const tokens = await issueTokens(user)
  return { user: toSafeUser(user), tokens }
}

export const logoutUser = async (refreshToken: string) => {
  const tokenHash = sha256(refreshToken)
  await deleteRefreshTokenByHash(tokenHash)
}
