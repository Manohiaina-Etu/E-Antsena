import { creerClient } from '@e-antsena/shared'

export const supabase = creerClient(
  import.meta.env.VITE_SUPABASE_URL || 'http://127.0.0.1:54321',
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'cle-manquante',
)
