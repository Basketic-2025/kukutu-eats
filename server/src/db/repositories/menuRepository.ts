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

import { supabase } from '../supabase'
import { AppError } from '../../utils/errors'
import { ensureUniqueSlug, slugify } from '../../utils/slugify'

export type MenuFilters = {
  category?: MenuCategory
  tag?: DietaryTag
  search?: string
}

export const listMenuItems = async (filters?: MenuFilters): Promise<MenuItem[]> => {
  let query = supabase
    .from('menu_items')
    .select('*')
    .eq('is_available', true)
    .order('name')

  if (filters?.category) {
    query = query.eq('category', filters.category)
  }

  if (filters?.tag) {
    query = query.contains('tags', [filters.tag])
  }

  if (filters?.search) {
    const searchTerm = filters.search.trim().toLowerCase()
    query = query.or(`name.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`)
  }

  const { data, error } = await query

  if (error) {
    throw new AppError({
      message: 'Failed to fetch menu items',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  return data.map(row => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    price: row.price,
    originalPrice: row.original_price || undefined,
    discount: row.discount || undefined,
    currency: row.currency,
    category: row.category as MenuCategory,
    tags: row.tags as DietaryTag[],
    imageUrl: row.image_url,
    isAvailable: row.is_available
  }))
}

export const findMenuItemById = async (id: string): Promise<MenuItem | null> => {
  const { data, error } = await supabase
    .from('menu_items')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    if (error.code === 'PGRST116') return null // No rows found
    throw new AppError({
      message: 'Failed to fetch menu item',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  return {
    id: data.id,
    name: data.name,
    slug: data.slug,
    description: data.description,
    price: data.price,
    originalPrice: data.original_price || undefined,
    discount: data.discount || undefined,
    currency: data.currency,
    category: data.category as MenuCategory,
    tags: data.tags as DietaryTag[],
    imageUrl: data.image_url,
    isAvailable: data.is_available
  }
}

export const findMenuItemBySlug = async (slug: string): Promise<MenuItem | null> => {
  const { data, error } = await supabase
    .from('menu_items')
    .select('*')
    .eq('slug', slug)
    .single()

  if (error) {
    if (error.code === 'PGRST116') return null // No rows found
    throw new AppError({
      message: 'Failed to fetch menu item',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  return {
    id: data.id,
    name: data.name,
    slug: data.slug,
    description: data.description,
    price: data.price,
    originalPrice: data.original_price || undefined,
    discount: data.discount || undefined,
    currency: data.currency,
    category: data.category as MenuCategory,
    tags: data.tags as DietaryTag[],
    imageUrl: data.image_url,
    isAvailable: data.is_available
  }
}

export const createMenuItem = async (input: CreateMenuItemInput): Promise<MenuItem> => {
  const data = createMenuItemSchema.parse(input)

  // Generate unique slug
  const baseSlug = data.slug?.trim().toLowerCase() ?? slugify(data.name)

  // Check if slug exists and make it unique
  let slug = baseSlug
  let counter = 1
  while (true) {
    const existing = await findMenuItemBySlug(slug)
    if (!existing) break
    slug = `${baseSlug}-${counter}`
    counter++
  }

  const menuItemData = {
    id: data.id ?? ulid(),
    name: data.name.trim(),
    slug,
    description: data.description.trim(),
    price: data.price,
    original_price: data.originalPrice || null,
    discount: data.discount || null,
    currency: 'KES',
    category: data.category,
    tags: data.tags ?? [],
    image_url: data.imageUrl,
    is_available: data.isAvailable ?? true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }

  const { data: inserted, error } = await supabase
    .from('menu_items')
    .insert([menuItemData])
    .select()
    .single()

  if (error) {
    throw new AppError({
      message: 'Failed to create menu item',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  return {
    id: inserted.id,
    name: inserted.name,
    slug: inserted.slug,
    description: inserted.description,
    price: inserted.price,
    originalPrice: inserted.original_price || undefined,
    discount: inserted.discount || undefined,
    currency: inserted.currency,
    category: inserted.category as MenuCategory,
    tags: inserted.tags as DietaryTag[],
    imageUrl: inserted.image_url,
    isAvailable: inserted.is_available
  }
}

export const updateMenuItem = async (
  id: string,
  updates: Partial<Omit<MenuItem, 'id'>>
): Promise<MenuItem> => {
  updateMenuItemSchema.parse(updates)

  const updateData: any = {
    updated_at: new Date().toISOString()
  }

  if (updates.name) updateData.name = updates.name.trim()
  if (updates.slug) updateData.slug = updates.slug.trim().toLowerCase()
  if (updates.description) updateData.description = updates.description.trim()
  if (updates.price !== undefined) updateData.price = updates.price
  if (updates.originalPrice !== undefined) updateData.original_price = updates.originalPrice
  if (updates.discount !== undefined) updateData.discount = updates.discount
  if (updates.category) updateData.category = updates.category
  if (updates.tags) updateData.tags = updates.tags
  if (updates.imageUrl) updateData.image_url = updates.imageUrl
  if (updates.isAvailable !== undefined) updateData.is_available = updates.isAvailable

  // Handle slug uniqueness
  if (updates.slug || updates.name) {
    let slug = updates.slug
    if (!slug && updates.name) {
      slug = slugify(updates.name)
    }

    if (slug) {
      // Check if slug exists for other items
      const { data: existing } = await supabase
        .from('menu_items')
        .select('id')
        .eq('slug', slug)
        .neq('id', id)
        .single()

      if (existing) {
        // Make slug unique
        let counter = 1
        let uniqueSlug = slug
        while (true) {
          const { data: conflict } = await supabase
            .from('menu_items')
            .select('id')
            .eq('slug', uniqueSlug)
            .neq('id', id)
            .single()

          if (!conflict) break
          uniqueSlug = `${slug}-${counter}`
          counter++
        }
        updateData.slug = uniqueSlug
      } else {
        updateData.slug = slug
      }
    }
  }

  const { data, error } = await supabase
    .from('menu_items')
    .update(updateData)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      throw new AppError({ message: 'Menu item not found', status: 404, code: 'MENU_NOT_FOUND' })
    }
    throw new AppError({
      message: 'Failed to update menu item',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  return {
    id: data.id,
    name: data.name,
    slug: data.slug,
    description: data.description,
    price: data.price,
    originalPrice: data.original_price || undefined,
    discount: data.discount || undefined,
    currency: data.currency,
    category: data.category as MenuCategory,
    tags: data.tags as DietaryTag[],
    imageUrl: data.image_url,
    isAvailable: data.is_available
  }
}

export const deleteMenuItem = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('menu_items')
    .delete()
    .eq('id', id)

  if (error) {
    throw new AppError({
      message: 'Failed to delete menu item',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }
}

export const resetMenu = async (items: MenuItem[]): Promise<void> => {
  // Clear existing menu items
  const { error: deleteError } = await supabase
    .from('menu_items')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000') // Delete all

  if (deleteError) {
    throw new AppError({
      message: 'Failed to reset menu',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  // Insert new menu items
  const menuData = items.map(item => ({
    id: item.id,
    name: item.name,
    slug: item.slug,
    description: item.description,
    price: item.price,
    original_price: item.originalPrice || null,
    discount: item.discount || null,
    currency: item.currency,
    category: item.category,
    tags: item.tags,
    image_url: item.imageUrl,
    is_available: item.isAvailable,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }))

  const { error: insertError } = await supabase
    .from('menu_items')
    .insert(menuData)

  if (insertError) {
    throw new AppError({
      message: 'Failed to reset menu',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }
}
