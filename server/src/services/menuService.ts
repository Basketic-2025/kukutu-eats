import type { CreateMenuItemInput, MenuCategory, MenuItem, DietaryTag, UpdateMenuItemInput } from '@kukuku/types'

import { AppError } from '../utils/errors'
import {
  createMenuItem,
  deleteMenuItem,
  findMenuItemById,
  findMenuItemBySlug,
  listMenuItems,
  updateMenuItem
} from '../db'

export const getMenu = async (filters?: {
  category?: MenuCategory
  tag?: DietaryTag
  search?: string
}) => {
  const results = await listMenuItems({
    category: filters?.category,
    tag: filters?.tag,
    search: filters?.search
  })
  return results
}

export const getMenuItem = async (slug: string): Promise<MenuItem> => {
  const item = await findMenuItemBySlug(slug)
  if (!item) {
    throw new AppError({ message: 'Menu item not found', status: 404, code: 'MENU_NOT_FOUND' })
  }
  return item
}

export const addMenuItem = (data: CreateMenuItemInput) => createMenuItem(data)

export const editMenuItem = async (id: string, updates: UpdateMenuItemInput) => {
  const existing = await findMenuItemById(id)
  if (!existing) {
    throw new AppError({ message: 'Menu item not found', status: 404, code: 'MENU_NOT_FOUND' })
  }
  return updateMenuItem(id, updates as Partial<MenuItem>)
}

export const removeMenuItem = async (id: string) => {
  const existing = await findMenuItemById(id)
  if (!existing) {
    throw new AppError({ message: 'Menu item not found', status: 404, code: 'MENU_NOT_FOUND' })
  }
  await deleteMenuItem(id)
}

export const getRecommendedMenuItems = async (category: MenuCategory) => {
  const items = await listMenuItems({ category })
  return items.slice(0, 3)
}


