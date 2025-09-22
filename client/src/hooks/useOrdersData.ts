import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { CreateOrderInput, OrderStatus } from '@kukuku/types'
import toast from 'react-hot-toast'

import {
  createOrder,
  getAdminMetrics,
  getAdminOrders,
  getMyOrders,
  getOrderById,
  updateOrderStatus
} from '../api/orders'

export const useMyOrders = () =>
  useQuery({
    queryKey: ['orders'],
    queryFn: getMyOrders
  })

export const useOrderDetails = (orderId: string | undefined) =>
  useQuery({
    queryKey: ['orders', orderId],
    queryFn: () => getOrderById(orderId ?? ''),
    enabled: Boolean(orderId)
  })

export const useAdminOrders = (filters: { status?: OrderStatus; dateFrom?: string; dateTo?: string }) =>
  useQuery({
    queryKey: ['admin-orders', filters],
    queryFn: () => getAdminOrders(filters),
    enabled: Boolean(filters)
  })

export const useAdminMetrics = () =>
  useQuery({
    queryKey: ['admin-metrics'],
    queryFn: getAdminMetrics,
    staleTime: 1000 * 60
  })

export const useCreateOrder = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateOrderInput) => createOrder(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] })
    },
    onError: () => toast.error('We could not place that order. Please check your details and retry.')
  })
}

export const useAdminUpdateOrderStatus = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ orderId, status }: { orderId: string; status: OrderStatus }) => updateOrderStatus(orderId, status),
    onSuccess: (order) => {
      toast.success(`Order now ${order.status.replaceAll('_', ' ').toLowerCase()}`)
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] })
      queryClient.invalidateQueries({ queryKey: ['admin-metrics'] })
    },
    onError: () => toast.error('Could not update order status')
  })
}


