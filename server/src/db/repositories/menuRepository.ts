import { ulid } from 'ulid'

import {
  createMenuItemSchema,
  menuItemSchema,
  updateMenuItemSchema,
  type CreateMenuItemInput,
  type MenuCategory,
  type MenuItem,
  type DietaryTag
} from '@kukuku/types'

import { clone } from '../../utils/clone'
import { AppError } from '../../utils/errors'
import { ensureUniqueSlug, slugify } from '../../utils/slugify'
import { createArrayStore } from '../jsonStore'

const menuStore = createArrayStore<MenuItem>({ fileName: 'menu.json', schema: menuItemSchema })

let cache: MenuItem[] | null = null
let idIndex = new Map<string, MenuItem>()
let slugIndex = new Map<string, MenuItem>()

const buildIndexes = (items: MenuItem[]) => {
  idIndex = new Map(items.map((item) => [item.id, item]))
  slugIndex = new Map(items.map((item) => [item.slug, item]))
}

const hydrateCache = async (): Promise<MenuItem[]> => {
  if (!cache) {
    const items = await menuStore.get()
    cache = items
    buildIndexes(items)
  }
  return cache
}

const updateCache = (items: MenuItem[]) => {
  cache = items
  buildIndexes(items)
}

export type MenuFilters = {
  category?: MenuCategory
  tag?: DietaryTag
  search?: string
}

export const listMenuItems = async (filters?: MenuFilters): Promise<MenuItem[]> => {
  const items = await hydrateCache()
  let results = items
  if (filters?.category) {
    results = results.filter((item) => item.category === filters.category)
  }
  if (filters?.tag) {
    results = results.filter((item) => item.tags.includes(filters.tag!))
  }
  if (filters?.search) {
    const query = filters.search.trim().toLowerCase()
    results = results.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.tags.some((tag) => tag.toLowerCase().includes(query))
    )
  }
  return clone(results)
}

export const findMenuItemById = async (id: string): Promise<MenuItem | null> => {
  await hydrateCache()
  return idIndex.get(id) ?? null
}

export const findMenuItemBySlug = async (slug: string): Promise<MenuItem | null> => {
  await hydrateCache()
  return slugIndex.get(slug) ?? null
}

export const createMenuItem = async (input: CreateMenuItemInput): Promise<MenuItem> => {
  const data = createMenuItemSchema.parse(input)
  const items = await hydrateCache()
  const existingSlugs = new Set(items.map((item) => item.slug))
  const baseSlug = data.slug?.trim().toLowerCase() ?? slugify(data.name)
  const slug = ensureUniqueSlug(baseSlug, existingSlugs)

  const menuItem: MenuItem = {
    id: data.id ?? ulid(),
    name: data.name.trim(),
    slug,
    description: data.description.trim(),
    price: data.price,
    currency: 'KES',
    category: data.category,
    tags: data.tags ?? [],
    imageUrl: data.imageUrl,
    isAvailable: data.isAvailable ?? true
  }

  const stored = await menuStore.update((current) => {
    if (current.some((item) => item.slug === slug)) {
      throw new AppError({ message: 'Menu item slug already exists', status: 409, code: 'MENU_DUPLICATE' })
    }
    return [...current, menuItem]
  })

  updateCache(stored)
  return menuItem
}

export const updateMenuItem = async (
  id: string,
  updates: Partial<Omit<MenuItem, 'id'>>
): Promise<MenuItem> => {
  updateMenuItemSchema.parse(updates)
  let updatedItem: MenuItem | undefined
  const items = await menuStore.update((current) => {
    if (!current.some((item) => item.id === id)) {
      throw new AppError({ message: 'Menu item not found', status: 404, code: 'MENU_NOT_FOUND' })
    }
    return current.map((item) => {
      if (item.id !== id) {
        return item
      }
      let slug = item.slug
      if (updates.slug && updates.slug !== item.slug) {
        const existingSlugs = new Set(current.filter((x) => x.id !== id).map((x) => x.slug))
        slug = ensureUniqueSlug(updates.slug.trim().toLowerCase(), existingSlugs)
      } else if (updates.name && !updates.slug) {
        const existingSlugs = new Set(current.filter((x) => x.id !== id).map((x) => x.slug))
        const computed = slugify(updates.name)
        slug = ensureUniqueSlug(computed, existingSlugs)
      }
      updatedItem = {
        ...item,
        ...updates,
        name: updates.name ? updates.name.trim() : item.name,
        description: updates.description ? updates.description.trim() : item.description,
        slug,
        tags: updates.tags ?? item.tags
      }
      return updatedItem!
    })
  })
  updateCache(items)
  return updatedItem!
}

export const deleteMenuItem = async (id: string): Promise<void> => {
  const items = await menuStore.update((current) => {
    const exists = current.some((item) => item.id === id)
    if (!exists) {
      throw new AppError({ message: 'Menu item not found', status: 404, code: 'MENU_NOT_FOUND' })
    }
    return current.filter((item) => item.id !== id)
  })
  updateCache(items)
}

export const resetMenu = async (items: MenuItem[]): Promise<void> => {
  const validated = items.map((item) => menuItemSchema.parse(item))
  const stored = await menuStore.set(validated)
  updateCache(stored)
}
