import type { MenuItem } from '@kukuku/types'

import { apiClient } from './client'

export interface MenuQuery {
  category?: string
  tag?: string
  search?: string
}

export const fetchMenu = async (query?: MenuQuery) => {
  const response = await apiClient.get<{ menu: MenuItem[] }>('/menu', {
    params: query
  })
  return response.data.menu
}

export const fetchMenuItem = async (slug: string) => {
  const response = await apiClient.get<{ item: MenuItem }>(`/menu/${slug}`)
  return response.data.item
}
