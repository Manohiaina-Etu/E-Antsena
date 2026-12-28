import { reactive } from 'vue'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

export const auth = reactive({
  userId: null as string | null,
  email: null as string | null,
  roles: [] as string[],
  initialized: false,
  loading: true,
})

let authSubscription: { unsubscribe: () => void } | undefined
let sessionRevision = 0
let initialization: Promise<void> | undefined

function appliquerSession(session: Session | null): void {
  const revision = ++sessionRevision
  auth.userId = session?.user.id ?? null
  auth.email = session?.user.email ?? null
  auth.roles = []
  auth.initialized = true
  auth.loading = false

  if (session) {
    void Promise.resolve(
      supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', session.user.id),
    )
      .then(({ data, error }) => {
        if (revision === sessionRevision) {
          auth.roles = error ? [] : (data ?? []).map(({ role }) => role)
        }
      })
      .catch(() => {
        if (revision === sessionRevision) auth.roles = []
      })
  }
}

export function initialiserAuth(): Promise<void> {
  if (initialization) return initialization

  initialization = (async () => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      void appliquerSession(session)
    })
    authSubscription = data.subscription

    const { data: sessionData, error } = await supabase.auth.getSession()
    if (!error) appliquerSession(sessionData.session)
    else {
      auth.initialized = true
      auth.loading = false
    }
  })()

  return initialization
}

export async function synchroniserSession(session?: Session | null): Promise<void> {
  if (session !== undefined) {
    appliquerSession(session)
    return
  }

  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  appliquerSession(data.session)
}

export async function chargerSession(): Promise<void> {
  await initialiserAuth()
}

export function arreterEcouteAuth(): void {
  authSubscription?.unsubscribe()
  authSubscription = undefined
  initialization = undefined
}
