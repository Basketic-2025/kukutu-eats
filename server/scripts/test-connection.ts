#!/usr/bin/env tsx

import { supabase } from '../src/db/supabase'

async function testConnection() {
  console.log('🔗 Testing Supabase connection...')

  try {
    // Test basic connection
    const { data, error } = await supabase
      .from('users')
      .select('count')
      .limit(1)

    if (error) {
      console.error('❌ Connection failed:', error.message)
      console.log('\n📋 Please ensure you have:')
      console.log('1. Created tables in Supabase using the SQL schema')
      console.log('2. Set correct environment variables')
      console.log('3. Enabled Row Level Security if needed')
      return
    }

    console.log('✅ Supabase connection successful!')

    // Test if tables exist by trying to select from them
    const tables = ['users', 'menu_items', 'orders', 'order_items', 'payment_intents']

    for (const table of tables) {
      try {
        const { error: tableError } = await supabase
          .from(table)
          .select('*')
          .limit(1)

        if (tableError) {
          console.log(`⚠️  Table '${table}' may not exist or have RLS issues`)
        } else {
          console.log(`✅ Table '${table}' is accessible`)
        }
      } catch (err) {
        console.log(`❌ Table '${table}' error:`, err)
      }
    }

  } catch (error) {
    console.error('❌ Unexpected error:', error)
  }
}

testConnection()
