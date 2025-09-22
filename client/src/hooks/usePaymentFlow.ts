import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import toast from 'react-hot-toast'

import { confirmPayment, type ConfirmPaymentPayload } from '../api/payments'

export const usePaymentFlow = () => {
  const [requiresAction, setRequiresAction] = useState(false)
  const paymentMutation = useMutation({
    mutationFn: confirmPayment,
    onSuccess: (result) => {
      if (result.status === 'requires_action') {
        setRequiresAction(true)
        toast('Authentication required to finish payment', {
          icon: '🔐'
        })
      } else if (result.status === 'succeeded') {
        setRequiresAction(false)
        toast.success('Payment confirmed!')
      } else {
        toast.error('Payment was declined. Try another card.')
      }
    },
    onError: () => toast.error('Payment could not be processed')
  })

  const confirm = (payload: ConfirmPaymentPayload) => paymentMutation.mutate(payload)

  const authenticate = (payload: ConfirmPaymentPayload) =>
    paymentMutation.mutate({ ...payload, threeDSAuthenticated: true })

  return {
    confirm,
    authenticate,
    requiresAction,
    isLoading: paymentMutation.isPending
  }
}
