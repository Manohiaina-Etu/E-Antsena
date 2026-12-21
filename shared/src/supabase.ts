import { createClient } from '@supabase/supabase-js'
import type { Database } from './database'

export const creerClient = (url: string, cle: string) => createClient<Database>(url, cle)
