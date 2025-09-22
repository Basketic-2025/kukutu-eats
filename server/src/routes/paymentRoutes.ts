import { Router } from 'express'
import { confirmPaymentSchema } from '@kukuku/types'

import { requireAuth } from '../middleware/auth'
import { paymentRateLimiter } from '../middleware/rateLimiters'
import { AppError } from '../utils/errors'
import { confirmMockPayment, createMockPaymentIntent } from '../services/paymentService'
import { getOrderForUser, replaceOrderPaymentIntent } from '../services/orderService'
import { findOrderById } from '../db'

const router = Router()

router.post('/create-intent', requireAuth, paymentRateLimiter, async (req, res, next) => {
  try {
    const { orderId } = req.body
    if (!orderId || typeof orderId !== 'string') {
      throw new AppError({ message: 'orderId is required', status: 400, code: 'MISSING_ORDER' })
    }
    let order
    if (req.user?.role === 'admin') {
      order = await findOrderById(orderId)
      if (!order) {
        throw new AppError({ message: 'Order not found', status: 404, code: 'ORDER_NOT_FOUND' })
      }
    } else {
      order = await getOrderForUser(req.user!.id, orderId)
    }
    const intent = await createMockPaymentIntent(order.total, 'KES')
    await replaceOrderPaymentIntent(order.id, intent.id)
    res.json({
      clientSecret: intent.clientSecret,
      amount: intent.amount,
      currency: intent.currency
    })
  } catch (error) {
    next(error)
  }
})

router.post('/confirm', requireAuth, paymentRateLimiter, async (req, res, next) => {
  try {
    const payload = confirmPaymentSchema.parse(req.body)
    const result = await confirmMockPayment(payload)
    res.json(result)
  } catch (error) {
    next(error)
  }
})

export default router
