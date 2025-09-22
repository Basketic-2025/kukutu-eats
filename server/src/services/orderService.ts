import type { CreateOrderInput, Order, OrderStatus } from '@kukuku/types'

import {
  createOrder as createOrderRecord,
  findMenuItemById,
  findOrderById,
  findOrderByPaymentIntentId,
  listOrders,
  listOrdersByUser,
  updateOrder,
  updateOrderStatus
} from '../db'
import { AppError } from '../utils/errors'
import { createMockPaymentIntent } from './paymentService'

const DELIVERY_BASE_FEE = 180
const DELIVERY_SURCHARGE: Record<string, number> = {
  '00': 0,
  '10': 60,
  '20': 120,
  '30': 180,
  '40': 220,
  '50': 260
}

const calculateDeliveryFee = (postalCode: string): number => {
  const trimmed = postalCode.trim()
  const prefix = trimmed.slice(0, 2)
  const surcharge = DELIVERY_SURCHARGE[prefix] ?? 200
  return DELIVERY_BASE_FEE + surcharge
}

export const createOrder = async (
  userId: string,
  input: CreateOrderInput
): Promise<{ order: Order; clientSecret: string }> => {
  if (input.deliveryOption === 'SCHEDULED' && !input.scheduledSlot) {
    throw new AppError({ message: 'Scheduled orders require a time slot', status: 400, code: 'MISSING_SLOT' })
  }

  const orderItems = []
  for (const item of input.items) {
    const menuItem = await findMenuItemById(item.menuItemId)
    if (!menuItem || !menuItem.isAvailable) {
      throw new AppError({
        message: 'One or more items are unavailable',
        status: 400,
        code: 'ITEM_UNAVAILABLE'
      })
    }
    orderItems.push({
      menuItemId: menuItem.id,
      name: menuItem.name,
      unitPrice: menuItem.price,
      qty: item.qty
    })
  }

  const subtotal = orderItems.reduce((sum, item) => sum + item.unitPrice * item.qty, 0)
  const deliveryFee = calculateDeliveryFee(input.address.postalCode)
  const total = subtotal + deliveryFee

  const paymentIntent = await createMockPaymentIntent(total, 'KES')

  const order = await createOrderRecord({
    userId,
    items: orderItems,
    subtotal,
    deliveryFee,
    total,
    address: {
      line1: input.address.line1.trim(),
      line2: input.address.line2?.trim(),
      city: input.address.city.trim(),
      postalCode: input.address.postalCode.trim()
    },
    status: 'PENDING_PAYMENT',
    paymentIntentId: paymentIntent.id,
    deliveryOption: input.deliveryOption,
    scheduledSlot: input.scheduledSlot,
    notes: input.notes
  })

  return { order, clientSecret: paymentIntent.clientSecret }
}

export const getOrderForUser = async (userId: string, orderId: string) => {
  const order = await findOrderById(orderId)
  if (!order || order.userId !== userId) {
    throw new AppError({ message: 'Order not found', status: 404, code: 'ORDER_NOT_FOUND' })
  }
  return order
}

export const getOrdersForUser = (userId: string) => listOrdersByUser(userId)

export const getAllOrders = () => listOrders()

export const advanceOrderStatus = async (orderId: string, status: OrderStatus) => {
  const order = await findOrderById(orderId)
  if (!order) {
    throw new AppError({ message: 'Order not found', status: 404, code: 'ORDER_NOT_FOUND' })
  }
  const validTransitions: Record<OrderStatus, OrderStatus[]> = {
    PENDING_PAYMENT: ['PAID'],
    PAID: ['PREPARING'],
    PREPARING: ['OUT_FOR_DELIVERY'],
    OUT_FOR_DELIVERY: ['DELIVERED'],
    DELIVERED: []
  }
  if (!validTransitions[order.status].includes(status)) {
    throw new AppError({ message: 'Invalid status transition', status: 400, code: 'INVALID_STATUS' })
  }
  return updateOrderStatus(orderId, status)
}

export const markOrderPaid = async (paymentIntentId: string) => {
  const order = await findOrderByPaymentIntentId(paymentIntentId)
  if (!order) {
    return null
  }
  if (order.status === 'PENDING_PAYMENT') {
    return updateOrder(order.id, { status: 'PAID' })
  }
  return order
}
export const getOrderMetrics = async () => {
  const orders = await listOrders()
  const fulfilledStatuses: OrderStatus[] = ['PAID', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED']
  const revenue = orders
    .filter((order) => fulfilledStatuses.includes(order.status))
    .reduce((sum, order) => sum + order.total, 0)
  const paidOrders = orders.filter((order) => fulfilledStatuses.includes(order.status)).length
  return {
    totalOrders: orders.length,
    paidOrders,
    revenue
  }
}

export const replaceOrderPaymentIntent = async (orderId: string, paymentIntentId: string) => {
  return updateOrder(orderId, { paymentIntentId, status: 'PENDING_PAYMENT' })
}

