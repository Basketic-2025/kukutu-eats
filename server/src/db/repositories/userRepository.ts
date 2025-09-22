import { ulid } from 'ulid'

import { userSchema, type User, type UserRole } from '@kukuku/types'

import { createArrayStore } from '../jsonStore'
import { AppError } from '../../utils/errors'
import { clone } from '../../utils/clone'

const userStore = createArrayStore<User>({ fileName: 'users.json', schema: userSchema })

let cache: User[] | null = null
let emailIndex = new Map<string, User>()
let idIndex = new Map<string, User>()

const buildIndexes = (users: User[]) => {
  emailIndex = new Map(users.map((user) => [user.email, user]))
  idIndex = new Map(users.map((user) => [user.id, user]))
}

const hydrateCache = async (): Promise<User[]> => {
  if (!cache) {
    const users = await userStore.get()
    buildIndexes(users)
    cache = users
  }
  return cache
}

const updateCache = (users: User[]) => {
  cache = users
  buildIndexes(users)
}

export const listUsers = async (): Promise<User[]> => {
  const users = await hydrateCache()
  return clone(users)
}

export const findUserById = async (id: string): Promise<User | null> => {
  await hydrateCache()
  return idIndex.get(id) ?? null
}

export const findUserByEmail = async (email: string): Promise<User | null> => {
  const normalized = email.trim().toLowerCase()
  await hydrateCache()
  return emailIndex.get(normalized) ?? null
}

export const createUser = async (input: { email: string; passwordHash: string; name: string; role?: UserRole }): Promise<User> => {
  const email = input.email.trim().toLowerCase()
  const newUser: User = {
    id: ulid(),
    email,
    passwordHash: input.passwordHash,
    name: input.name.trim(),
    role: input.role ?? 'user',
    createdAt: new Date().toISOString()
  }

  const users = await userStore.update((current) => {
    if (current.some((user) => user.email === email)) {
      throw new AppError({
        message: 'Email already registered',
        status: 409,
        code: 'EMAIL_EXISTS'
      })
    }
    return [...current, newUser]
  })

  updateCache(users)
  return newUser
}

export const updateUser = async (id: string, updates: Partial<Pick<User, 'name' | 'role' | 'passwordHash'>>): Promise<User> => {
  let updatedUser: User | undefined
  const users = await userStore.update((current) => {
    const next = current.map((user) => {
      if (user.id !== id) {
        return user
      }
      updatedUser = {
        ...user,
        ...('name' in updates && updates.name ? { name: updates.name.trim() } : {}),
        ...('role' in updates && updates.role ? { role: updates.role } : {}),
        ...('passwordHash' in updates && updates.passwordHash
          ? { passwordHash: updates.passwordHash }
          : {})
      }
      return updatedUser
    })
    if (!updatedUser) {
      throw new AppError({ message: 'User not found', status: 404, code: 'USER_NOT_FOUND' })
    }
    return next
  })
  updateCache(users)
  return updatedUser!
}

export const deleteUser = async (id: string): Promise<void> => {
  const users = await userStore.update((current) => {
    const exists = current.some((user) => user.id === id)
    if (!exists) {
      throw new AppError({ message: 'User not found', status: 404, code: 'USER_NOT_FOUND' })
    }
    return current.filter((user) => user.id !== id)
  })
  updateCache(users)
}

export const resetUsers = async (users: User[]): Promise<void> => {
  const validated = users.map((user) => userSchema.parse(user))
  const stored = await userStore.set(validated)
  updateCache(stored)
}
