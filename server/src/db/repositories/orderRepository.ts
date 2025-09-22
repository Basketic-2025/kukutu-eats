import { ulid } from 'ulid'

import { orderSchema, type Order, type OrderStatus } from '@kukuku/types'

import { clone } from '../../utils/clone'
import { AppError } from '../../utils/errors'
import { createArrayStore } from '../jsonStore'

const orderStore = createArrayStore<Order>({ fileName: 'orders.json', schema: orderSchema })

let cache: Order[] | null = null
let idIndex = new Map<string, Order>()
let userIndex = new Map<string, Order[]>()
let paymentIntentIndex = new Map<string, Order>()

const buildIndexes = (orders: Order[]) => {
  idIndex = new Map(orders.map((order) => [order.id, order]))
  userIndex = new Map()
  paymentIntentIndex = new Map()
  for (const order of orders) {
    const list = userIndex.get(order.userId) ?? []
    list.push(order)
    userIndex.set(order.userId, list)
    paymentIntentIndex.set(order.paymentIntentId, order)
  }
}

const hydrateCache = async (): Promise<Order[]> => {
  if (!cache) {
    const orders = await orderStore.get()
    cache = orders
    buildIndexes(orders)
  }
  return cache
}

const updateCache = (orders: Order[]) => {
  cache = orders
  buildIndexes(orders)
}

export const listOrders = async (): Promise<Order[]> => {
  const orders = await hydrateCache()
  return clone(orders)
}

export const listOrdersByUser = async (userId: string): Promise<Order[]> => {
  await hydrateCache()
  return clone(userIndex.get(userId) ?? [])
}

export const findOrderById = async (id: string): Promise<Order | null> => {
  await hydrateCache()
  return idIndex.get(id) ?? null
}

export const findOrderByPaymentIntentId = async (paymentIntentId: string): Promise<Order | null> => {
  await hydrateCache()
  return paymentIntentIndex.get(paymentIntentId) ?? null
}

export const createOrder = async (order: Omit<Order, 'id' | 'createdAt'>): Promise<Order> => {
  const newOrder: Order = {
    ...order,
    id: ulid(),
    createdAt: new Date().toISOString()
  }
  orderSchema.parse(newOrder)

  const orders = await orderStore.update((current) => [...current, newOrder])
  updateCache(orders)
  return newOrder
}

export const updateOrder = async (id: string, updates: Partial<Order>): Promise<Order> => {
  let updatedOrder: Order | undefined
  const orders = await orderStore.update((current) => {
    const exists = current.some((order) => order.id === id)
    if (!exists) {
      throw new AppError({ message: 'Order not found', status: 404, code: 'ORDER_NOT_FOUND' })
    }
    return current.map((order) => {
      if (order.id !== id) {
        return order
      }
      updatedOrder = {
        ...order,
        ...updates
      }
      orderSchema.parse(updatedOrder)
      return updatedOrder!
    })
  })
  updateCache(orders)
  return updatedOrder!
}

export const updateOrderStatus = async (id: string, status: OrderStatus): Promise<Order> => {
  return updateOrder(id, { status })
}

export const resetOrders = async (orders: Order[]): Promise<void> => {
  const validated = orders.map((order) => orderSchema.parse(order))
  const stored = await orderStore.set(validated)
  updateCache(stored)
}
