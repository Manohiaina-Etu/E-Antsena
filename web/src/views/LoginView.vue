<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'

const router = useRouter()
const email = ref('')
const motDePasse = ref('')
const erreur = ref('')

async function connecter() {
  const { error } = await supabase.auth.signInWithPassword({ email: email.value, password: motDePasse.value })
  if (error) erreur.value = error.message
  else router.push('/')
}
</script>
<template>
  <form @submit.prevent="connecter" style="display: grid; gap: .5rem; max-width: 20rem">
    <h1>Connexion</h1>
    <input v-model="email" type="email" placeholder="E-mail" required />
    <input v-model="motDePasse" type="password" placeholder="Mot de passe" required />
    <button>Se connecter</button>
    <p>{{ erreur }}</p>
  </form>
</template>
