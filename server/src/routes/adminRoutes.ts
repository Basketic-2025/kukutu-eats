import { Router } from 'express'
import { orderStatusSchema } from '@kukuku/types'

import { requireAdmin, requireAuth } from '../middleware/auth'
import { AppError } from '../utils/errors'
import { getAllOrders, getOrderMetrics, advanceOrderStatus } from '../services/orderService'

const router = Router()

router.use(requireAuth, requireAdmin)

router.get('/orders', async (req, res, next) => {
  try {
    const { status, dateFrom, dateTo } = req.query
    const orders = await getAllOrders()
    const filtered = orders.filter((order) => {
      let matches = true
      if (status && typeof status === 'string') {
        const parsed = orderStatusSchema.safeParse(status)
        matches = matches && parsed.success && order.status === parsed.data
      }
      if (dateFrom && typeof dateFrom === 'string') {
        matches = matches && order.createdAt >= new Date(dateFrom).toISOString()
      }
      if (dateTo && typeof dateTo === 'string') {
        matches = matches && order.createdAt <= new Date(dateTo).toISOString()
      }
      return matches
    })
    res.json({ orders: filtered })
  } catch (error) {
    next(error)
  }
})

router.patch('/orders/:id/status', async (req, res, next) => {
  try {
    if (!req.body.status) {
      throw new AppError({ message: 'Status is required', status: 400, code: 'MISSING_STATUS' })
    }
    const status = orderStatusSchema.parse(req.body.status)
    const order = await advanceOrderStatus(req.params.id, status)
    res.json({ order })
  } catch (error) {
    next(error)
  }
})

router.get('/metrics', async (_req, res, next) => {
  try {
    const metrics = await getOrderMetrics()
    res.json({ metrics })
  } catch (error) {
    next(error)
  }
})

export default router
