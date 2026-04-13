import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Mancano le variabili ambiente VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY. ' +
    'Copia .env.example in .env e inserisci le credenziali del progetto Supabase.'
  )
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey)