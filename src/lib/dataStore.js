import { createLocalStore } from './localStore'
import { isSupabaseConfigured } from './supabaseClient'
import { createSupabaseStore } from './supabaseStore'

export function createDataStore() {
  return isSupabaseConfigured ? createSupabaseStore() : createLocalStore()
}
