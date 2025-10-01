import { ulid } from 'ulid'

import { orderSchema, type Order, type OrderItem, type OrderStatus } from '@kukuku/types'

import { supabase } from '../supabase'
import { AppError } from '../../utils/errors'

export const listOrders = async (): Promise<Order[]> => {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (*)
    `)
    .order('created_at', { ascending: false })

  if (error) {
    throw new AppError({
      message: 'Failed to fetch orders',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  return data.map(row => ({
    id: row.id,
    userId: row.user_id,
    items: row.order_items.map((item: any) => ({
      menuItemId: item.menu_item_id,
      name: item.name,
      unitPrice: item.unit_price,
      qty: item.qty
    })),
    subtotal: row.subtotal,
    deliveryFee: row.delivery_fee,
    total: row.total,
    address: row.address,
    status: row.status as OrderStatus,
    createdAt: row.created_at,
    paymentIntentId: row.payment_intent_id,
    deliveryOption: row.delivery_option,
    scheduledSlot: row.scheduled_slot || undefined,
    notes: row.notes || undefined
  }))
}

export const listOrdersByUser = async (userId: string): Promise<Order[]> => {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (*)
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new AppError({
      message: 'Failed to fetch user orders',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  return data.map(row => ({
    id: row.id,
    userId: row.user_id,
    items: row.order_items.map((item: any) => ({
      menuItemId: item.menu_item_id,
      name: item.name,
      unitPrice: item.unit_price,
      qty: item.qty
    })),
    subtotal: row.subtotal,
    deliveryFee: row.delivery_fee,
    total: row.total,
    address: row.address,
    status: row.status as OrderStatus,
    createdAt: row.created_at,
    paymentIntentId: row.payment_intent_id,
    deliveryOption: row.delivery_option,
    scheduledSlot: row.scheduled_slot || undefined,
    notes: row.notes || undefined
  }))
}

export const findOrderById = async (id: string): Promise<Order | null> => {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (*)
    `)
    .eq('id', id)
    .single()

  if (error) {
    if (error.code === 'PGRST116') return null // No rows found
    throw new AppError({
      message: 'Failed to fetch order',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  return {
    id: data.id,
    userId: data.user_id,
    items: data.order_items.map((item: any) => ({
      menuItemId: item.menu_item_id,
      name: item.name,
      unitPrice: item.unit_price,
      qty: item.qty
    })),
    subtotal: data.subtotal,
    deliveryFee: data.delivery_fee,
    total: data.total,
    address: data.address,
    status: data.status as OrderStatus,
    createdAt: data.created_at,
    paymentIntentId: data.payment_intent_id,
    deliveryOption: data.delivery_option,
    scheduledSlot: data.scheduled_slot || undefined,
    notes: data.notes || undefined
  }
}

export const findOrderByPaymentIntentId = async (paymentIntentId: string): Promise<Order | null> => {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (*)
    `)
    .eq('payment_intent_id', paymentIntentId)
    .single()

  if (error) {
    if (error.code === 'PGRST116') return null // No rows found
    throw new AppError({
      message: 'Failed to fetch order by payment intent',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  return {
    id: data.id,
    userId: data.user_id,
    items: data.order_items.map((item: any) => ({
      menuItemId: item.menu_item_id,
      name: item.name,
      unitPrice: item.unit_price,
      qty: item.qty
    })),
    subtotal: data.subtotal,
    deliveryFee: data.delivery_fee,
    total: data.total,
    address: data.address,
    status: data.status as OrderStatus,
    createdAt: data.created_at,
    paymentIntentId: data.payment_intent_id,
    deliveryOption: data.delivery_option,
    scheduledSlot: data.scheduled_slot || undefined,
    notes: data.notes || undefined
  }
}

export const createOrder = async (order: Omit<Order, 'id' | 'createdAt'>): Promise<Order> => {
  const newOrder: Order = {
    ...order,
    id: ulid(),
    createdAt: new Date().toISOString()
  }
  orderSchema.parse(newOrder)

  // Insert order
  const orderData = {
    id: newOrder.id,
    user_id: newOrder.userId,
    subtotal: newOrder.subtotal,
    delivery_fee: newOrder.deliveryFee,
    total: newOrder.total,
    address: newOrder.address,
    status: newOrder.status,
    payment_intent_id: newOrder.paymentIntentId || null,
    delivery_option: newOrder.deliveryOption,
    scheduled_slot: newOrder.scheduledSlot || null,
    notes: newOrder.notes || null,
    created_at: newOrder.createdAt
  }

  const { error: orderError } = await supabase
    .from('orders')
    .insert([orderData])

  if (orderError) {
    throw new AppError({
      message: 'Failed to create order',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  // Insert order items
  const orderItemsData = newOrder.items.map((item: OrderItem) => ({
    order_id: newOrder.id,
    menu_item_id: item.menuItemId,
    name: item.name,
    unit_price: item.unitPrice,
    qty: item.qty,
    created_at: newOrder.createdAt
  }))

  const { error: itemsError } = await supabase
    .from('order_items')
    .insert(orderItemsData)

  if (itemsError) {
    throw new AppError({
      message: 'Failed to create order items',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  return newOrder
}

export const updateOrder = async (id: string, updates: Partial<Order>): Promise<Order> => {
  const updateData: any = {}

  if (updates.status) updateData.status = updates.status
  if (updates.paymentIntentId !== undefined) updateData.payment_intent_id = updates.paymentIntentId
  if (updates.deliveryOption) updateData.delivery_option = updates.deliveryOption
  if (updates.scheduledSlot !== undefined) updateData.scheduled_slot = updates.scheduledSlot
  if (updates.notes !== undefined) updateData.notes = updates.notes

  const { error } = await supabase
    .from('orders')
    .update(updateData)
    .eq('id', id)

  if (error) {
    throw new AppError({
      message: 'Failed to update order',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  const updatedOrder = await findOrderById(id)
  if (!updatedOrder) {
    throw new AppError({ message: 'Order not found', status: 404, code: 'ORDER_NOT_FOUND' })
  }

  return updatedOrder
}

export const updateOrderStatus = async (id: string, status: OrderStatus): Promise<Order> => {
  return updateOrder(id, { status })
}

export const resetOrders = async (orders: Order[]): Promise<void> => {
  // Clear existing orders and order items
  const { error: deleteItemsError } = await supabase
    .from('order_items')
    .delete()
    .neq('id', 0) // Delete all

  if (deleteItemsError) {
    throw new AppError({
      message: 'Failed to reset order items',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  const { error: deleteOrdersError } = await supabase
    .from('orders')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000') // Delete all

  if (deleteOrdersError) {
    throw new AppError({
      message: 'Failed to reset orders',
      status: 500,
      code: 'DATABASE_ERROR'
    })
  }

  // Insert new orders and order items
  for (const order of orders) {
    const orderData = {
      id: order.id,
      user_id: order.userId,
      subtotal: order.subtotal,
      delivery_fee: order.deliveryFee,
      total: order.total,
      address: order.address,
      status: order.status,
      payment_intent_id: order.paymentIntentId || null,
      delivery_option: order.deliveryOption,
      scheduled_slot: order.scheduledSlot || null,
      notes: order.notes || null,
      created_at: order.createdAt
    }

    const { error: orderError } = await supabase
      .from('orders')
      .insert([orderData])

    if (orderError) {
      throw new AppError({
        message: 'Failed to reset order',
        status: 500,
        code: 'DATABASE_ERROR'
      })
    }

    // Insert order items
    const orderItemsData = order.items.map((item: OrderItem) => ({
      order_id: order.id,
      menu_item_id: item.menuItemId,
      name: item.name,
      unit_price: item.unitPrice,
      qty: item.qty,
      created_at: order.createdAt
    }))

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItemsData)

    if (itemsError) {
      throw new AppError({
        message: 'Failed to reset order items',
        status: 500,
        code: 'DATABASE_ERROR'
      })
    }
  }
}

