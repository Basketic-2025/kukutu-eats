import { Router } from 'express'
import { createOrderSchema } from '@kukuku/types'

import { requireAuth } from '../middleware/auth'
import { createOrder as createOrderService, getOrderForUser, getOrdersForUser } from '../services/orderService'

const router = Router()

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const data = createOrderSchema.parse(req.body)
    const result = await createOrderService(req.user!.id, data)
    res.status(201).json({
      order: result.order,
      payment: {
        clientSecret: result.clientSecret,
        amount: result.order.total,
        currency: 'KES'
      }
    })
  } catch (error) {
    next(error)
  }
})

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const orders = await getOrdersForUser(req.user!.id)
    res.json({ orders })
  } catch (error) {
    next(error)
  }
})

router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const order = await getOrderForUser(req.user!.id, req.params.id)
    res.json({ order })
  } catch (error) {
    next(error)
  }
})

export default router
