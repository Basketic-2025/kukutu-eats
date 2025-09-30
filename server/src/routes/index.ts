import { Router } from 'express'

import adminRoutes from './adminRoutes'
import authRoutes from './authRoutes'
import menuRoutes from './menuRoutes'
import orderRoutes from './orderRoutes'
import paymentRoutes from './paymentRoutes'
import siteRoutes from './siteRoutes'
import chatbotRoutes from './chatbotRoutes'

const router = Router()

router.use('/auth', authRoutes)
router.use('/menu', menuRoutes)
router.use('/orders', orderRoutes)
router.use('/payments', paymentRoutes)
router.use('/admin', adminRoutes)
router.use('/site', siteRoutes)
router.use('/chatbot', chatbotRoutes)

export default router
