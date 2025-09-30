import { createClient } from '@supabase/supabase-js'
import env from '../config/env'

export const supabase = createClient(env.supabaseUrl, env.supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

// For admin operations (use service key if needed)
// export const supabaseAdmin = createClient(env.supabaseUrl, env.supabaseServiceKey)
