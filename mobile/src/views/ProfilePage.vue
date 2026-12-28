<script setup lang="ts">
import { ref } from 'vue'
import { IonButton, IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/vue'
import { auth } from '../stores/auth'
import { supabase } from '../lib/supabase'
import router from '../router'

const erreur = ref('')
const envoi = ref(false)

async function deconnecter(): Promise<void> {
  erreur.value = ''
  envoi.value = true
  const { error } = await supabase.auth.signOut()
  envoi.value = false
  if (error) {
    erreur.value = 'Déconnexion impossible pour le moment.'
    return
  }
  await router.replace('/connexion')
}
</script>

<template>
  <ion-page>
    <ion-header>
      <ion-toolbar><ion-title>Profil</ion-title></ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <section v-if="auth.userId" class="profile">
        <h1>Mon compte</h1>
        <p v-if="auth.email">{{ auth.email }}</p>
        <p class="roles">Rôle(s) : {{ auth.roles.length ? auth.roles.join(', ') : 'consommateur' }}</p>
        <p v-if="erreur" class="error" role="alert">{{ erreur }}</p>
        <ion-button expand="block" fill="outline" :disabled="envoi" @click="deconnecter">
          {{ envoi ? 'Déconnexion…' : 'Se déconnecter' }}
        </ion-button>
      </section>
      <section v-else class="profile">
        <h1>Bienvenue sur E-Antsena</h1>
        <p>Connecte-toi pour gérer ton compte et publier tes offres.</p>
        <ion-button expand="block" router-link="/connexion">Se connecter ou créer un compte</ion-button>
      </section>
    </ion-content>
  </ion-page>
</template>

<style scoped>
.profile {
  width: min(100%, 34rem);
  margin: 1rem auto;
}

.roles {
  color: var(--ion-color-medium-shade);
}

.error {
  color: var(--ion-color-danger);
}
</style>
