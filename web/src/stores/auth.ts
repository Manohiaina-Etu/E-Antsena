import { reactive } from 'vue'
import type { Database } from '@e-antsena/shared'
import { supabase } from '../lib/supabase'

export type UserRole = Database['public']['Enums']['role_utilisateur']

export const auth = reactive({
  userId: null as string | null,
  email: null as string | null,
  roles: [] as UserRole[],
  message: null as string | null,
})

export function aAccesAdministration(roles = auth.roles) {
  return roles.some((role) => role === 'admin' || role === 'moderateur')
}

export function effacerSession(message: string | null = null) {
  auth.userId = null
  auth.email = null
  auth.roles = []
  auth.message = message
}

export async function chargerSession() {
  const { data, error } = await supabase.auth.getSession()
  if (error) {
    effacerSession('Impossible de vérifier votre session. Réessayez.')
    return false
  }

  const session = data.session
  if (!session) {
    effacerSession()
    return true
  }

  auth.userId = session.user.id
  auth.email = session.user.email ?? null

  const { data: roles, error: rolesError } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', session.user.id)

  if (rolesError) {
    auth.roles = []
    auth.message = 'Impossible de vérifier vos droits. Réessayez.'
    return false
  }

  auth.roles = roles.map(({ role }) => role)
  return true
}
