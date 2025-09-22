import { Router } from 'express'

import { siteContentSchema } from '@kukuku/types'

import { requireAdmin, requireAuth } from '../middleware/auth'
import { getSiteContent, updateSiteContent } from '../db'

const router = Router()

router.get('/', async (_req, res, next) => {
  try {
    const site = await getSiteContent()
    res.json({ site })
  } catch (error) {
    next(error)
  }
})

router.patch('/', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const payload = siteContentSchema.partial().parse(req.body)
    const site = await updateSiteContent(payload)
    res.json({ site })
  } catch (error) {
    next(error)
  }
})

export default router
