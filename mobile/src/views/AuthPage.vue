<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  IonButton, IonContent, IonHeader, IonInput, IonItem, IonLabel, IonPage, IonSegment, IonSegmentButton, IonText, IonTitle, IonToolbar,
} from '@ionic/vue'
import { supabase } from '../lib/supabase'
import { auth, synchroniserSession } from '../stores/auth'
import router from '../router'
import type { Session } from '@supabase/supabase-js'

const mode = ref<'login' | 'signup'>('login')
const nom = ref('')
const email = ref('')
const motDePasse = ref('')
const confirmation = ref('')
const erreur = ref('')
const information = ref('')
const envoi = ref(false)
const estInscription = computed(() => mode.value === 'signup')

function messageErreur(message: string, code?: string): string {
  const valeur = `${code ?? ''} ${message}`.toLowerCase()
  if (code === 'email_address_invalid' || (valeur.includes('email address') && valeur.includes('invalid'))) {
    return 'Cette adresse e-mail ne semble pas valide. Utilise une adresse e-mail réelle.'
  }
  if (code === 'user_already_exists' || valeur.includes('user already registered') || valeur.includes('already been registered')) {
    return 'Cette adresse e-mail est déjà utilisée.'
  }
  if (valeur.includes('invalid login credentials')) return 'Adresse e-mail ou mot de passe incorrect.'
  if (valeur.includes('email not confirmed')) return 'Confirme ton adresse e-mail avant de te connecter.'
  if (valeur.includes('password should be') || valeur.includes('weak_password')) {
    return 'Le mot de passe doit contenir au moins 8 caractères.'
  }
  if (valeur.includes('rate limit')) return 'Trop de tentatives. Réessaie dans quelques minutes.'
  return 'Connexion impossible pour le moment. Vérifie ta connexion et réessaie.'
}

async function soumettre(): Promise<void> {
  if (envoi.value) return
  erreur.value = ''
  information.value = ''

  const adresse = email.value.trim()
  if (!adresse || !motDePasse.value) {
    erreur.value = 'Renseigne ton adresse e-mail et ton mot de passe.'
    return
  }
  if (estInscription.value && !nom.value.trim()) {
    erreur.value = 'Renseigne ton nom.'
    return
  }
  if (motDePasse.value.length < 8) {
    erreur.value = 'Le mot de passe doit contenir au moins 8 caractères.'
    return
  }
  if (estInscription.value && motDePasse.value !== confirmation.value) {
    erreur.value = 'Les deux mots de passe ne correspondent pas.'
    return
  }

  envoi.value = true
  let sessionCreee = false
  let inscriptionReussie = false
  let session: Session | null = null
  try {
    if (estInscription.value) {
      const { data, error: authError } = await supabase.auth.signUp({
        email: adresse,
        password: motDePasse.value,
        options: { data: { nom: nom.value.trim() } },
      })
      if (authError) throw authError
      if (!data.session) {
        information.value = 'Compte créé. Consulte ta boîte mail pour confirmer ton adresse avant de te connecter.'
        mode.value = 'login'
        motDePasse.value = ''
        confirmation.value = ''
        return
      }
      session = data.session
      sessionCreee = true
      inscriptionReussie = true
    } else {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: adresse,
        password: motDePasse.value,
      })
      if (authError) throw authError
      session = data.session
      sessionCreee = true
    }
  } catch (cause) {
    const err = cause as { message?: string; code?: string }
    erreur.value = messageErreur(err.message ?? '', err.code)
  } finally {
    envoi.value = false
  }

  if (!sessionCreee) return

  try {
    await synchroniserSession(session)
    if (!auth.userId) throw new Error('La session ne s’est pas initialisée.')
    const redirect = router.currentRoute.value.query.redirect
    const destination = inscriptionReussie
      ? '/tabs/profil'
      : typeof redirect === 'string'
        ? redirect
        : '/tabs/profil'
    await router.replace(destination)
  } catch (cause) {
    console.error('Échec de synchronisation ou de redirection après authentification.', cause)
    information.value = 'Compte créé et connecté, mais la redirection a échoué. Ouvre Profil pour continuer.'
  }
}
</script>

<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>{{ estInscription ? 'Créer un compte' : 'Connexion' }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <main class="auth-form">
        <ion-segment v-model="mode" @ion-change="erreur = ''; information = ''">
          <ion-segment-button value="login"><ion-label>Se connecter</ion-label></ion-segment-button>
          <ion-segment-button value="signup"><ion-label>Créer un compte</ion-label></ion-segment-button>
        </ion-segment>

        <form @submit.prevent="soumettre">
          <ion-item v-if="estInscription">
            <ion-input v-model="nom" label="Nom" label-placement="stacked" autocomplete="name" required />
          </ion-item>
          <ion-item>
            <ion-input
              v-model="email"
              label="Adresse e-mail"
              label-placement="stacked"
              type="email"
              autocomplete="email"
              inputmode="email"
              required
            />
          </ion-item>
          <ion-item>
            <ion-input
              v-model="motDePasse"
              label="Mot de passe"
              label-placement="stacked"
              type="password"
              :autocomplete="estInscription ? 'new-password' : 'current-password'"
              :minlength="8"
              required
            />
          </ion-item>
          <ion-item v-if="estInscription">
            <ion-input
              v-model="confirmation"
              label="Confirmer le mot de passe"
              label-placement="stacked"
              type="password"
              autocomplete="new-password"
              :minlength="8"
              required
            />
          </ion-item>

          <ion-text v-if="erreur" color="danger"><p role="alert">{{ erreur }}</p></ion-text>
          <ion-text v-if="information" color="success"><p role="status">{{ information }}</p></ion-text>
          <ion-button expand="block" type="submit" :disabled="envoi" class="submit-button">
            {{ envoi ? 'Patiente…' : estInscription ? 'Créer mon compte' : 'Se connecter' }}
          </ion-button>
        </form>
      </main>
    </ion-content>
  </ion-page>
</template>

<style scoped>
.auth-form {
  width: min(100%, 30rem);
  margin: 1.5rem auto;
}

form {
  display: grid;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

.submit-button {
  margin-top: 0.75rem;
}
</style>
