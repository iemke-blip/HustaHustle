import { createClient } from '@supabase/supabase-js'

// Publieke sleutels: bedoeld voor gebruik in de browser. Toegang wordt
// geregeld door Row Level Security in de database, niet door deze sleutel.
const url = import.meta.env.VITE_SUPABASE_URL || 'https://vnkqiorzrawvhysrbkmj.supabase.co'
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_G8lA_ooKhC1iCPU9C-BXkA_48HnR1X0'

export const supabase = createClient(url, key)
