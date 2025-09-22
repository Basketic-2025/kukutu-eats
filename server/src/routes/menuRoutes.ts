import { Router } from 'express'
import {
  createMenuItemSchema,
  dietaryTagSchema,
  menuCategorySchema,
  updateMenuItemSchema,
  type DietaryTag,
  type MenuCategory
} from '@kukuku/types'

import { requireAdmin, requireAuth } from '../middleware/auth'
import { addMenuItem, editMenuItem, getMenu, getMenuItem, removeMenuItem } from '../services/menuService'

const router = Router()

router.get('/', async (req, res, next) => {
  try {
    const { category, tag, search } = req.query
    const filters = {
      category:
        typeof category === 'string' && category.trim() && menuCategorySchema.safeParse(category).success
          ? (category as MenuCategory)
          : undefined,
      tag:
        typeof tag === 'string' && tag.trim() && dietaryTagSchema.safeParse(tag).success
          ? (tag as DietaryTag)
          : undefined,
      search: typeof search === 'string' && search.trim() ? search : undefined
    }
    const menu = await getMenu(filters)
    res.json({ menu })
  } catch (error) {
    next(error)
  }
})

router.get('/:slug', async (req, res, next) => {
  try {
    const item = await getMenuItem(req.params.slug)
    res.json({ item })
  } catch (error) {
    next(error)
  }
})

router.post('/', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const payload = createMenuItemSchema.parse(req.body)
    const item = await addMenuItem(payload)
    res.status(201).json({ item })
  } catch (error) {
    next(error)
  }
})

router.patch('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const payload = updateMenuItemSchema.parse(req.body)
    const item = await editMenuItem(req.params.id, payload)
    res.json({ item })
  } catch (error) {
    next(error)
  }
})

router.delete('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    await removeMenuItem(req.params.id)
    res.status(204).send()
  } catch (error) {
    next(error)
  }
})

export default router
