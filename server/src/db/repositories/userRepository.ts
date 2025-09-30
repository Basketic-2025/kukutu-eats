import { ulid } from 'ulid'

import { userSchema, type User, type UserRole } from '@kukuku/types'

import { supabase } from '../supabase'
import { AppError } from '../../utils/errors'

export const listUsers = async (): Promise<User[]> => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    throw new AppError({
      message: 'Failed to fetch users',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  return data.map(row => ({
    id: row.id,
    email: row.email,
    passwordHash: row.password_hash,
    name: row.name,
    role: row.role as UserRole,
    createdAt: row.created_at
  }))
}

export const findUserById = async (id: string): Promise<User | null> => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    if (error.code === 'PGRST116') return null // No rows found
    throw new AppError({
      message: 'Failed to fetch user',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  return {
    id: data.id,
    email: data.email,
    passwordHash: data.password_hash,
    name: data.name,
    role: data.role as UserRole,
    createdAt: data.created_at
  }
}

export const findUserByEmail = async (email: string): Promise<User | null> => {
  const normalized = email.trim().toLowerCase()
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('email', normalized)
    .single()

  if (error) {
    if (error.code === 'PGRST116') return null // No rows found
    throw new AppError({
      message: 'Failed to fetch user',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  return {
    id: data.id,
    email: data.email,
    passwordHash: data.password_hash,
    name: data.name,
    role: data.role as UserRole,
    createdAt: data.created_at
  }
}

export const createUser = async (input: { email: string; passwordHash: string; name: string; role?: UserRole }): Promise<User> => {
  const email = input.email.trim().toLowerCase()

  // Check if user already exists
  const existing = await findUserByEmail(email)
  if (existing) {
    throw new AppError({
      message: 'Email already registered',
      status: 409,
      code: 'EMAIL_EXISTS'
    })
  }

  const userData = {
    id: ulid(),
    email,
    password_hash: input.passwordHash,
    name: input.name.trim(),
    role: input.role ?? 'user',
    created_at: new Date().toISOString()
  }

  const { data, error } = await supabase
    .from('users')
    .insert([userData])
    .select()
    .single()

  if (error) {
    throw new AppError({
      message: 'Failed to create user',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  return {
    id: data.id,
    email: data.email,
    passwordHash: data.password_hash,
    name: data.name,
    role: data.role as UserRole,
    createdAt: data.created_at
  }
}

export const updateUser = async (id: string, updates: Partial<Pick<User, 'name' | 'role' | 'passwordHash'>>): Promise<User> => {
  const updateData: any = {}

  if (updates.name) updateData.name = updates.name.trim()
  if (updates.role) updateData.role = updates.role
  if (updates.passwordHash) updateData.password_hash = updates.passwordHash

  const { data, error } = await supabase
    .from('users')
    .update(updateData)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      throw new AppError({ message: 'User not found', status: 404, code: 'USER_NOT_FOUND' })
    }
    throw new AppError({
      message: 'Failed to update user',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  return {
    id: data.id,
    email: data.email,
    passwordHash: data.password_hash,
    name: data.name,
    role: data.role as UserRole,
    createdAt: data.created_at
  }
}

export const deleteUser = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('users')
    .delete()
    .eq('id', id)

  if (error) {
    throw new AppError({
      message: 'Failed to delete user',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }
}

export const resetUsers = async (users: User[]): Promise<void> => {
  // Clear existing users
  const { error: deleteError } = await supabase
    .from('users')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000') // Delete all

  if (deleteError) {
    throw new AppError({
      message: 'Failed to reset users',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  // Insert new users
  const userData = users.map(user => ({
    id: user.id,
    email: user.email,
    password_hash: user.passwordHash,
    name: user.name,
    role: user.role,
    created_at: user.createdAt
  }))

  const { error: insertError } = await supabase
    .from('users')
    .insert(userData)

  if (insertError) {
    throw new AppError({
      message: 'Failed to reset users',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }
}
