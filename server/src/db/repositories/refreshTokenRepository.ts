import { ulid } from 'ulid'

import { refreshTokenSchema, type RefreshToken } from '@kukuku/types'

import { clone } from '../../utils/clone'
import { createArrayStore } from '../jsonStore'

const tokenStore = createArrayStore<RefreshToken>({
  fileName: 'refreshTokens.json',
  schema: refreshTokenSchema
})

let cache: RefreshToken[] | null = null
let idIndex = new Map<string, RefreshToken>()
let hashIndex = new Map<string, RefreshToken>()
let userIndex = new Map<string, RefreshToken[]>()

const buildIndexes = (tokens: RefreshToken[]) => {
  idIndex = new Map(tokens.map((token) => [token.id, token]))
  hashIndex = new Map(tokens.map((token) => [token.tokenHash, token]))
  userIndex = new Map()
  for (const token of tokens) {
    const list = userIndex.get(token.userId) ?? []
    list.push(token)
    userIndex.set(token.userId, list)
  }
}

const hydrateCache = async (): Promise<RefreshToken[]> => {
  if (!cache) {
    const tokens = await tokenStore.get()
    cache = tokens
    buildIndexes(tokens)
  }
  return cache
}

const updateCache = (tokens: RefreshToken[]) => {
  cache = tokens
  buildIndexes(tokens)
}

export const listRefreshTokensByUser = async (userId: string): Promise<RefreshToken[]> => {
  await hydrateCache()
  return clone(userIndex.get(userId) ?? [])
}

export const createRefreshToken = async (input: {
  userId: string
  tokenHash: string
  expiresAt: string
}): Promise<RefreshToken> => {
  const token: RefreshToken = {
    id: ulid(),
    userId: input.userId,
    tokenHash: input.tokenHash,
    createdAt: new Date().toISOString(),
    expiresAt: input.expiresAt
  }
  refreshTokenSchema.parse(token)
  const tokens = await tokenStore.update((current) => [...current, token])
  updateCache(tokens)
  return token
}

export const deleteRefreshToken = async (tokenId: string): Promise<void> => {
  const tokens = await tokenStore.update((current) => current.filter((token) => token.id !== tokenId))
  updateCache(tokens)
}

export const deleteRefreshTokensForUser = async (userId: string): Promise<void> => {
  const tokens = await tokenStore.update((current) => current.filter((token) => token.userId !== userId))
  updateCache(tokens)
}

export const findRefreshTokenByHash = async (tokenHash: string): Promise<RefreshToken | null> => {
  await hydrateCache()
  return hashIndex.get(tokenHash) ?? null
}

export const resetRefreshTokens = async (tokens: RefreshToken[]): Promise<void> => {
  const validated = tokens.map((token) => refreshTokenSchema.parse(token))
  const stored = await tokenStore.set(validated)
  updateCache(stored)
}

export const deleteRefreshTokenByHash = async (tokenHash: string): Promise<void> => {
  const tokens = await tokenStore.update((current) => current.filter((token) => token.tokenHash !== tokenHash))
  updateCache(tokens)
}
