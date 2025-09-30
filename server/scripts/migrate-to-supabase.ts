#!/usr/bin/env tsx

import fs from 'fs'
import path from 'path'
import { supabase } from '../src/db/supabase'
import { menuItemSchema, userSchema, type MenuItem, type User } from '@kukuku/types'
import env from '../src/config/env'

const DATA_DIR = env.dataDir

async function migrateMenuData() {
  console.log('🔄 Migrating menu data...')

  try {
    const menuPath = path.join(DATA_DIR, 'menu.json')
    console.log('📂 Looking for menu.json at:', menuPath)

    if (!fs.existsSync(menuPath)) {
      console.log('⚠️  No menu.json found, skipping menu migration')
      return
    }

    const rawData = fs.readFileSync(menuPath, 'utf8')
    console.log('📄 Read menu.json, length:', rawData.length)

    // Remove BOM and trim whitespace
    const cleanData = rawData.replace(/^\uFEFF/, '').trim()
    console.log('🧹 Cleaned data, first 50 chars:', cleanData.substring(0, 50))

    const menuData = JSON.parse(cleanData)
    const validatedMenu = menuData.map((item: any) => menuItemSchema.parse(item))

    // Transform to Supabase format
    const menuInsertData = validatedMenu.map((item: MenuItem) => ({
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

    const { error } = await supabase
      .from('menu_items')
      .upsert(menuInsertData, { onConflict: 'id' })

    if (error) {
      console.error('❌ Menu migration failed:', error)
      throw error
    }

    console.log(`✅ Migrated ${validatedMenu.length} menu items`)
  } catch (error) {
    console.error('❌ Menu migration error:', error)
    throw error
  }
}

async function migrateUserData() {
  console.log('🔄 Migrating user data...')

  try {
    const usersPath = path.join(DATA_DIR, 'users.json')
    if (!fs.existsSync(usersPath)) {
      console.log('⚠️  No users.json found, skipping user migration')
      return
    }

    const userData = JSON.parse(fs.readFileSync(usersPath, 'utf8'))
    const validatedUsers = userData.map((user: any) => userSchema.parse(user))

    // Transform to Supabase format
    const userInsertData = validatedUsers.map((user: User) => ({
      id: user.id,
      email: user.email,
      password_hash: user.passwordHash,
      name: user.name,
      role: user.role,
      created_at: user.createdAt
    }))

    const { error } = await supabase
      .from('users')
      .upsert(userInsertData, { onConflict: 'id' })

    if (error) {
      console.error('❌ User migration failed:', error)
      throw error
    }

    console.log(`✅ Migrated ${validatedUsers.length} users`)
  } catch (error) {
    console.error('❌ User migration error:', error)
    throw error
  }
}

async function migrateOrderData() {
  console.log('🔄 Migrating order data...')

  try {
    const ordersPath = path.join(DATA_DIR, 'orders.json')
    if (!fs.existsSync(ordersPath)) {
      console.log('⚠️  No orders.json found, skipping order migration')
      return
    }

    const orderData = JSON.parse(fs.readFileSync(ordersPath, 'utf8'))

    // Migrate orders and order items
    for (const order of orderData) {
      // Insert order
      const orderInsertData = {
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
        .upsert([orderInsertData], { onConflict: 'id' })

      if (orderError) {
        console.error('❌ Order migration failed:', orderError)
        continue
      }

      // Insert order items
      const orderItemInsertData = order.items.map((item: any, index: number) => ({
        order_id: order.id,
        menu_item_id: item.menuItemId,
        name: item.name,
        unit_price: item.unitPrice,
        qty: item.qty,
        created_at: order.createdAt
      }))

      const { error: itemError } = await supabase
        .from('order_items')
        .upsert(orderItemInsertData, { onConflict: 'order_id,menu_item_id' })

      if (itemError) {
        console.error('❌ Order items migration failed:', itemError)
      }
    }

    console.log(`✅ Migrated ${orderData.length} orders`)
  } catch (error) {
    console.error('❌ Order migration error:', error)
    throw error
  }
}

async function migratePaymentIntents() {
  console.log('🔄 Migrating payment intents...')

  try {
    const paymentsPath = path.join(DATA_DIR, 'paymentIntents.json')
    if (!fs.existsSync(paymentsPath)) {
      console.log('⚠️  No paymentIntents.json found, skipping payment migration')
      return
    }

    const paymentData = JSON.parse(fs.readFileSync(paymentsPath, 'utf8'))

    const paymentInsertData = paymentData.map((payment: any) => ({
      id: payment.id,
      amount: payment.amount,
      currency: payment.currency,
      status: payment.status,
      client_secret: payment.clientSecret,
      created_at: payment.createdAt,
      updated_at: payment.updatedAt
    }))

    const { error } = await supabase
      .from('payment_intents')
      .upsert(paymentInsertData, { onConflict: 'id' })

    if (error) {
      console.error('❌ Payment intents migration failed:', error)
      throw error
    }

    console.log(`✅ Migrated ${paymentData.length} payment intents`)
  } catch (error) {
    console.error('❌ Payment intents migration error:', error)
    throw error
  }
}

async function main() {
  console.log('🚀 Starting migration to Supabase...\n')

  try {
    await migrateUserData()
    await migrateMenuData()
    await migratePaymentIntents()
    await migrateOrderData()

    console.log('\n🎉 Migration completed successfully!')
    console.log('💡 You can now remove the JSON files from the data directory if desired.')
  } catch (error) {
    console.error('\n❌ Migration failed:', error)
    process.exit(1)
  }
}

main()
