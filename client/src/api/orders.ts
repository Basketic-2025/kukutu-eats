import type { CreateOrderInput, Order, OrderStatus } from '@kukuku/types'

import { apiClient } from './client'

export interface CreateOrderResponse {
  order: Order
  payment: {
    clientSecret: string
    amount: number
    currency: string
  }
}

export const createOrder = async (payload: CreateOrderInput): Promise<CreateOrderResponse> => {
  const response = await apiClient.post<CreateOrderResponse>('/orders', payload)
  return response.data
}

export const getMyOrders = async (): Promise<Order[]> => {
  const response = await apiClient.get<{ orders: Order[] }>('/orders')
  return response.data.orders
}

export const getOrderById = async (orderId: string) => {
  const response = await apiClient.get<{ order: Order }>(`/orders/${orderId}`)
  return response.data.order
}

export const getAdminOrders = async (params?: { status?: OrderStatus; dateFrom?: string; dateTo?: string }) => {
  const response = await apiClient.get<{ orders: Order[] }>('/admin/orders', { params })
  return response.data.orders
}

export const getAdminMetrics = async () => {
  const response = await apiClient.get<{ metrics: { totalOrders: number; paidOrders: number; revenue: number } }>(
    '/admin/metrics'
  )
  return response.data.metrics
}

export const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
  const response = await apiClient.patch<{ order: Order }>(`/admin/orders/${orderId}/status`, { status })
  return response.data.order
}
