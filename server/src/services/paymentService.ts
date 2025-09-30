import type { ConfirmPaymentInput } from '@kukuku/types'

import { createPaymentIntent, findPaymentIntentByClientSecret, updatePaymentIntentStatus } from '../db'
import { AppError } from '../utils/errors'
import { markOrderPaid } from './orderService'

const sanitizeCardNumber = (value: string) => value.replace(/[^\d]/g, '')

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const PAYMENT_SUCCESS_CARD = '4242424242424242'
const PAYMENT_FAIL_CARD = '4000000000000002'

// Demo card numbers that work for testing
const DEMO_CARDS = [
  '4242424242424242', // Success
  '5555555555554444', // Success (Mastercard)
  '378282246310005',  // Success (Amex)
  '6011111111111117', // Success (Discover)
]

export const createMockPaymentIntent = async (amount: number, currency: 'KES') => {
  if (amount <= 0) {
    throw new AppError({ message: 'Amount must be positive', status: 400, code: 'INVALID_AMOUNT' })
  }
  return createPaymentIntent(amount, currency)
}

export const confirmMockPayment = async (input: ConfirmPaymentInput & { threeDSAuthenticated?: boolean }) => {
  const intent = await findPaymentIntentByClientSecret(input.clientSecret)
  if (!intent) {
    throw new AppError({ message: 'Payment intent not found', status: 404, code: 'INTENT_NOT_FOUND' })
  }

  const normalized = sanitizeCardNumber(input.card.number)
  const cardMeta = {
    brand: normalized.startsWith('4') ? 'visa' : 'card',
    last4: normalized.slice(-4)
  }

  await delay(200 + Math.random() * 400)

  if (normalized === PAYMENT_FAIL_CARD) {
    const updated = await updatePaymentIntentStatus(input.clientSecret, 'failed')
    return { status: 'failed' as const, paymentIntent: updated, card: cardMeta }
  }

  if (DEMO_CARDS.includes(normalized) || input.threeDSAuthenticated) {
    const updated = await updatePaymentIntentStatus(input.clientSecret, 'succeeded')
    await markOrderPaid(intent.id)
    return { status: 'succeeded' as const, paymentIntent: updated, card: cardMeta }
  }

  // For demo purposes, most cards succeed after 3DS
  if (!input.threeDSAuthenticated) {
    const updated = await updatePaymentIntentStatus(input.clientSecret, 'requires_action')
    return { status: 'requires_action' as const, paymentIntent: updated, card: cardMeta }
  }

  const updated = await updatePaymentIntentStatus(input.clientSecret, 'succeeded')
  await markOrderPaid(intent.id)
  return { status: 'succeeded' as const, paymentIntent: updated, card: cardMeta }
}
