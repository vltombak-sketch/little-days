import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// Keep local development usable until project credentials are added.
export const supabase = url && publishableKey
  ? createClient(url, publishableKey)
  : null
