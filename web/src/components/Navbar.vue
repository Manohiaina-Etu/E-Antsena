<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'
import { auth, effacerSession } from '../stores/auth'

const router = useRouter()
const enCours = ref(false)
const roleLabel = computed(() => (auth.roles.includes('admin') ? 'Administrateur' : 'Modérateur'))
const initiales = computed(() => auth.email?.slice(0, 1).toUpperCase() ?? 'E')

async function deconnecter() {
  if (enCours.value) return
  enCours.value = true

  const { error } = await supabase.auth.signOut()
  if (error) {
    auth.message = 'La déconnexion a échoué. Réessayez.'
    enCours.value = false
    return
  }

  effacerSession()
  await router.replace({ name: 'connexion' })
  enCours.value = false
}
</script>

<template>
  <header class="topbar">
    <a class="topbar-brand" href="/" aria-label="E-Antsena, tableau de bord">
      <span class="topbar-mark" aria-hidden="true">E</span>
      <span class="topbar-brand-name">E-Antsena</span>
      <span class="topbar-divider"></span>
      <span class="topbar-section">Administration</span>
    </a>

    <div v-if="auth.userId" class="topbar-account">
      <span class="role-pill"><span></span>{{ roleLabel }}</span>
      <div class="account-details">
        <span class="account-avatar">{{ initiales }}</span>
        <span class="account-email">{{ auth.email }}</span>
      </div>
      <button class="logout-button" type="button" :disabled="enCours" @click="deconnecter">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M10 17 15 12 10 7m5 5H3m9-9h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5" />
        </svg>
        <span>{{ enCours ? 'Déconnexion…' : 'Déconnexion' }}</span>
      </button>
    </div>
  </header>

  <div v-if="auth.message && auth.userId" class="global-alert" role="alert">
    <span class="global-alert-icon">!</span>
    <p>{{ auth.message }}</p>
    <button type="button" aria-label="Fermer le message" @click="auth.message = null">×</button>
  </div>
</template>
