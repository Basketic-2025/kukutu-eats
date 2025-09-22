import { useQuery } from '@tanstack/react-query'
import type { MenuCategory, DietaryTag } from '@kukuku/types'

import { fetchMenu, fetchMenuItem, type MenuQuery } from '../api/menu'

export const useMenu = (query?: MenuQuery) => {
  // Filter out empty/undefined values from the query
  const filteredQuery = query ? {
    category: query.category,
    tag: query.tag,
    search: query.search && query.search.trim() ? query.search : undefined
  } : undefined

  return useQuery({
    queryKey: ['menu', filteredQuery?.category, filteredQuery?.tag, filteredQuery?.search],
    queryFn: () => fetchMenu(filteredQuery)
  })
}

export const useMenuItem = (slug: string | undefined) =>
  useQuery({
    queryKey: ['menu-item', slug],
    queryFn: () => fetchMenuItem(slug ?? ''),
    enabled: Boolean(slug)
  })

export const menuCategories: { label: string; value: MenuCategory }[] = [
  { label: 'Bowls', value: 'bowls' },
  { label: 'Sides', value: 'sides' },
  { label: 'Drinks', value: 'drinks' },
  { label: 'Desserts', value: 'desserts' }
]

export const dietaryTags: { label: string; value: DietaryTag }[] = [
  { label: 'Vegan', value: 'vegan' },
  { label: 'Spicy', value: 'spicy' },
  { label: 'Gluten-free', value: 'gluten-free' },
  { label: 'Vegetarian', value: 'vegetarian' },
  { label: 'Nut-free', value: 'nut-free' }
]
