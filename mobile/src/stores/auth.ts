import { reactive } from 'vue'
import { supabase } from '../lib/supabase'

export const auth = reactive({ userId: null as string | null, roles: [] as string[] })

export async function chargerSession() {
  const { data } = await supabase.auth.getSession()
  auth.userId = data.session?.user.id ?? null
  auth.roles = []
  if (!auth.userId) return
  const res = await supabase.from('user_roles').select('role').eq('user_id', auth.userId)
  auth.roles = (res.data ?? []).map((r: { role: string }) => r.role)
}
