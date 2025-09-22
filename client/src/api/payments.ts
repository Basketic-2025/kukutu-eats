import type { CardDetails } from '@kukuku/types'

import { apiClient } from './client'

type PaymentStatus = 'succeeded' | 'failed' | 'requires_action'

export interface ConfirmPaymentPayload {
  clientSecret: string
  card: CardDetails
  threeDSAuthenticated?: boolean
}

export interface ConfirmPaymentResponse {
  status: PaymentStatus
  paymentIntent?: {
    id: string
    status: string
  }
  card?: {
    brand: string
    last4: string
  }
}

export const confirmPayment = async (payload: ConfirmPaymentPayload) => {
  const response = await apiClient.post<ConfirmPaymentResponse>('/payments/confirm', payload)
  return response.data
}
