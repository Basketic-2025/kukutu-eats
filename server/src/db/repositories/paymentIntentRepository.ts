import { nanoid } from 'nanoid'
import { ulid } from 'ulid'

import {
  paymentIntentSchema,
  type PaymentIntent,
  type PaymentStatus
} from '@kukuku/types'

import { clone } from '../../utils/clone'
import { createArrayStore } from '../jsonStore'

const paymentIntentStore = createArrayStore<PaymentIntent>({
  fileName: 'paymentIntents.json',
  schema: paymentIntentSchema
})

let cache: PaymentIntent[] | null = null
let idIndex = new Map<string, PaymentIntent>()
let clientSecretIndex = new Map<string, PaymentIntent>()

const buildIndexes = (intents: PaymentIntent[]) => {
  idIndex = new Map(intents.map((intent) => [intent.id, intent]))
  clientSecretIndex = new Map(intents.map((intent) => [intent.clientSecret, intent]))
}

const hydrateCache = async (): Promise<PaymentIntent[]> => {
  if (!cache) {
    const intents = await paymentIntentStore.get()
    cache = intents
    buildIndexes(intents)
  }
  return cache
}

const updateCache = (intents: PaymentIntent[]) => {
  cache = intents
  buildIndexes(intents)
}

export const listPaymentIntents = async (): Promise<PaymentIntent[]> => {
  const intents = await hydrateCache()
  return clone(intents)
}

export const findPaymentIntentByClientSecret = async (
  clientSecret: string
): Promise<PaymentIntent | null> => {
  await hydrateCache()
  return clientSecretIndex.get(clientSecret) ?? null
}

export const findPaymentIntentById = async (id: string): Promise<PaymentIntent | null> => {
  await hydrateCache()
  return idIndex.get(id) ?? null
}

export const createPaymentIntent = async (amount: number, currency: 'KES'): Promise<PaymentIntent> => {
  const now = new Date().toISOString()
  const intent: PaymentIntent = {
    id: ulid(),
    amount,
    currency,
    status: 'requires_payment_method',
    clientSecret: `pi_${nanoid(24)}`,
    createdAt: now,
    updatedAt: now
  }

  const intents = await paymentIntentStore.update((current) => [...current, intent])
  updateCache(intents)
  return intent
}

export const updatePaymentIntentStatus = async (
  clientSecret: string,
  status: PaymentStatus
): Promise<PaymentIntent | null> => {
  let updated: PaymentIntent | undefined
  const intents = await paymentIntentStore.update((current) =>
    current.map((intent) => {
      if (intent.clientSecret !== clientSecret) {
        return intent
      }
      updated = {
        ...intent,
        status,
        updatedAt: new Date().toISOString()
      }
      return updated!
    })
  )
  if (updated) {
    updateCache(intents)
    return updated
  }
  return null
}

export const resetPaymentIntents = async (intents: PaymentIntent[]): Promise<void> => {
  const validated = intents.map((intent) => paymentIntentSchema.parse(intent))
  const stored = await paymentIntentStore.set(validated)
  updateCache(stored)
}
