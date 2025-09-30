import { nanoid } from 'nanoid'
import { ulid } from 'ulid'

import {
  paymentIntentSchema,
  type PaymentIntent,
  type PaymentStatus
} from '@kukuku/types'

import { supabase } from '../supabase'
import { AppError } from '../../utils/errors'

export const listPaymentIntents = async (): Promise<PaymentIntent[]> => {
  const { data, error } = await supabase
    .from('payment_intents')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    throw new AppError({
      message: 'Failed to fetch payment intents',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  return data.map(row => ({
    id: row.id,
    amount: row.amount,
    currency: row.currency as 'KES',
    status: row.status as PaymentStatus,
    clientSecret: row.client_secret,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }))
}

export const findPaymentIntentByClientSecret = async (
  clientSecret: string
): Promise<PaymentIntent | null> => {
  const { data, error } = await supabase
    .from('payment_intents')
    .select('*')
    .eq('client_secret', clientSecret)
    .single()

  if (error) {
    if (error.code === 'PGRST116') return null // No rows found
    throw new AppError({
      message: 'Failed to fetch payment intent',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  return {
    id: data.id,
    amount: data.amount,
    currency: data.currency as 'KES',
    status: data.status as PaymentStatus,
    clientSecret: data.client_secret,
    createdAt: data.created_at,
    updatedAt: data.updated_at
  }
}

export const findPaymentIntentById = async (id: string): Promise<PaymentIntent | null> => {
  const { data, error } = await supabase
    .from('payment_intents')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    if (error.code === 'PGRST116') return null // No rows found
    throw new AppError({
      message: 'Failed to fetch payment intent',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  return {
    id: data.id,
    amount: data.amount,
    currency: data.currency as 'KES',
    status: data.status as PaymentStatus,
    clientSecret: data.client_secret,
    createdAt: data.created_at,
    updatedAt: data.updated_at
  }
}

export const createPaymentIntent = async (amount: number, currency: 'KES'): Promise<PaymentIntent> => {
  const now = new Date().toISOString()
  const intentData = {
    id: ulid(),
    amount,
    currency,
    status: 'requires_payment_method',
    client_secret: `pi_${nanoid(24)}_secret_${nanoid(24)}`,
    created_at: now,
    updated_at: now
  }

  const { data, error } = await supabase
    .from('payment_intents')
    .insert([intentData])
    .select()
    .single()

  if (error) {
    throw new AppError({
      message: 'Failed to create payment intent',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  return {
    id: data.id,
    amount: data.amount,
    currency: data.currency as 'KES',
    status: data.status as PaymentStatus,
    clientSecret: data.client_secret,
    createdAt: data.created_at,
    updatedAt: data.updated_at
  }
}

export const updatePaymentIntentStatus = async (
  clientSecret: string,
  status: PaymentStatus
): Promise<PaymentIntent | null> => {
  const now = new Date().toISOString()

  const { data, error } = await supabase
    .from('payment_intents')
    .update({ status, updated_at: now })
    .eq('client_secret', clientSecret)
    .select()
    .single()

  if (error) {
    if (error.code === 'PGRST116') return null // No rows found
    throw new AppError({
      message: 'Failed to update payment intent',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  return {
    id: data.id,
    amount: data.amount,
    currency: data.currency as 'KES',
    status: data.status as PaymentStatus,
    clientSecret: data.client_secret,
    createdAt: data.created_at,
    updatedAt: data.updated_at
  }
}

export const resetPaymentIntents = async (intents: PaymentIntent[]): Promise<void> => {
  // Clear existing payment intents
  const { error: deleteError } = await supabase
    .from('payment_intents')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000') // Delete all

  if (deleteError) {
    throw new AppError({
      message: 'Failed to reset payment intents',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  // Insert new payment intents
  const intentData = intents.map(intent => ({
    id: intent.id,
    amount: intent.amount,
    currency: intent.currency,
    status: intent.status,
    client_secret: intent.clientSecret,
    created_at: intent.createdAt,
    updated_at: intent.updatedAt
  }))

  const { error: insertError } = await supabase
    .from('payment_intents')
    .insert(intentData)

  if (insertError) {
    throw new AppError({
      message: 'Failed to reset payment intents',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }
}
