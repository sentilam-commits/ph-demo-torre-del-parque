import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

export const demoCredentials = {
  admin: {
    email: import.meta.env.VITE_DEMO_ADMIN_EMAIL || 'admin@torreparque.demo',
    password: import.meta.env.VITE_DEMO_ADMIN_PASSWORD || 'Demo12345!',
  },
  owner: {
    email: import.meta.env.VITE_DEMO_OWNER_EMAIL || 'marcela.diaz@example.com',
    password: import.meta.env.VITE_DEMO_OWNER_PASSWORD || 'Demo12345!',
  },
}
