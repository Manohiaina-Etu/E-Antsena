<script setup lang="ts">
import { onMounted, ref } from 'vue'
import {
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonNote,
  IonPage,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTitle,
  IonToggle,
  IonToolbar,
} from '@ionic/vue'
import { auth } from '../stores/auth'
import { supabase } from '../lib/supabase'
import { profileService } from '../services/profileService'
import { referentielService } from '../services/referentielService'
import type { Commune, Region } from '../services/referentielService'
import router from '../router'

const enChargement = ref(true)
const envoi = ref(false)
const erreur = ref('')
const erreurChargement = ref(false)
const succes = ref('')
const nom = ref('')
const regionId = ref<number | null>(null)
const communeId = ref<number | null>(null)
const regions = ref<Region[]>([])
const communes = ref<Commune[]>([])
const telephone = ref('')
const telephoneVisible = ref(false)
const producteur = ref(false)
const commercant = ref(false)
const verifie = ref(false)

async function chargerProfil(): Promise<void> {
  if (!auth.userId) {
    erreurChargement.value = true
    enChargement.value = false
    return
  }

  erreurChargement.value = false
  erreur.value = ''
  try {
    const [listeRegions, donnees] = await Promise.all([
      referentielService.regions(),
      profileService.charger(auth.userId),
    ])
    regions.value = listeRegions
    nom.value = donnees.profil.nom
    verifie.value = donnees.profil.verifie
    telephone.value = donnees.contact?.telephone ?? ''
    telephoneVisible.value = donnees.contact?.visible ?? false
    producteur.value = donnees.roles.includes('producteur')
    commercant.value = donnees.roles.includes('commercant')

    if (donnees.profil.commune_id !== null) {
      const commune = await referentielService.commune(donnees.profil.commune_id)
      if (commune) {
        regionId.value = commune.region_id
        communeId.value = commune.id
        communes.value = await referentielService.communes(commune.region_id)
      }
    }
  } catch {
    erreurChargement.value = true
  } finally {
    enChargement.value = false
  }
}

async function changerRegion(event: CustomEvent<{ value: number | null }>): Promise<void> {
  const valeur = event.detail.value
  regionId.value = typeof valeur === 'number' ? valeur : null
  communeId.value = null
  communes.value = []
  erreur.value = ''
  succes.value = ''
  if (regionId.value === null) return

  try {
    communes.value = await referentielService.communes(regionId.value)
  } catch {
    erreur.value = 'Impossible de charger les communes. Réessaie.'
  }
}

async function enregistrer(): Promise<void> {
  erreur.value = ''
  succes.value = ''
  if (!auth.userId) {
    erreur.value = 'Reconnecte-toi pour modifier ton profil.'
    return
  }
  if (!nom.value.trim()) {
    erreur.value = 'Renseigne ton nom.'
    return
  }
  if (telephoneVisible.value && !telephone.value.trim()) {
    erreur.value = 'Renseigne ton numéro avant de le rendre visible.'
    return
  }

  envoi.value = true
  try {
    await profileService.enregistrer({
      userId: auth.userId,
      nom: nom.value,
      communeId: communeId.value,
      telephone: telephone.value,
      telephoneVisible: telephoneVisible.value,
      producteur: producteur.value,
      commercant: commercant.value,
    })

    const rolesConserves = auth.roles.filter((role) => role !== 'producteur' && role !== 'commercant')
    auth.roles = [
      ...rolesConserves,
      ...(producteur.value ? ['producteur'] : []),
      ...(commercant.value ? ['commercant'] : []),
    ]
    succes.value = 'Profil enregistré.'
  } catch {
    erreur.value = 'Enregistrement impossible. Vérifie ta connexion et réessaie.'
  } finally {
    envoi.value = false
  }
}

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

onMounted(chargerProfil)
</script>

<template>
  <ion-page>
    <ion-header>
      <ion-toolbar><ion-title>Profil</ion-title></ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <section v-if="enChargement" class="profile state" aria-live="polite">
        <ion-spinner name="crescent" />
        <p>Chargement du profil…</p>
      </section>

      <section v-else-if="erreurChargement" class="profile state">
        <p class="error" role="alert">Impossible de charger ton profil.</p>
        <ion-button expand="block" @click="chargerProfil">Réessayer</ion-button>
      </section>

      <section v-else-if="auth.userId" class="profile">
        <div class="heading">
          <div>
            <h1>Mon profil</h1>
            <p v-if="auth.email" class="email">{{ auth.email }}</p>
          </div>
          <span v-if="verifie" class="verified" aria-label="Profil vérifié">Profil vérifié</span>
        </div>

        <form @submit.prevent="enregistrer">
          <ion-item>
            <ion-input v-model="nom" label="Nom" label-placement="stacked" autocomplete="name" required />
          </ion-item>

          <ion-item>
            <ion-select
              v-model="regionId"
              label="Région"
              label-placement="stacked"
              placeholder="Choisir une région"
              interface="popover"
              @ion-change="changerRegion"
            >
              <ion-select-option v-for="region in regions" :key="region.id" :value="region.id">
                {{ region.nom }}
              </ion-select-option>
            </ion-select>
          </ion-item>

          <ion-item>
            <ion-select
              v-model="communeId"
              label="Commune"
              label-placement="stacked"
              placeholder="Choisir une commune"
              interface="popover"
              :disabled="regionId === null || communes.length === 0"
            >
              <ion-select-option v-for="commune in communes" :key="commune.id" :value="commune.id">
                {{ commune.nom }}
              </ion-select-option>
            </ion-select>
          </ion-item>

          <fieldset>
            <legend>Mon activité</legend>
            <ion-item>
              <ion-toggle v-model="producteur" justify="space-between">Je suis producteur</ion-toggle>
            </ion-item>
            <ion-item>
              <ion-toggle v-model="commercant" justify="space-between">Je suis commerçant</ion-toggle>
            </ion-item>
          </fieldset>

          <fieldset>
            <legend>Contact</legend>
            <ion-item>
              <ion-input
                v-model="telephone"
                label="Téléphone"
                label-placement="stacked"
                type="tel"
                autocomplete="tel"
                inputmode="tel"
              />
            </ion-item>
            <ion-item>
              <ion-toggle v-model="telephoneVisible" justify="space-between" :disabled="!telephone.trim()">
                Rendre mon numéro visible aux acheteurs connectés
              </ion-toggle>
            </ion-item>
            <ion-note>Ton numéro reste privé tant que cette option est désactivée.</ion-note>
          </fieldset>

          <p v-if="erreur" class="error" role="alert">{{ erreur }}</p>
          <p v-if="succes" class="success" role="status">{{ succes }}</p>
          <ion-button expand="block" type="submit" :disabled="envoi">
            {{ envoi ? 'Enregistrement…' : 'Enregistrer le profil' }}
          </ion-button>
        </form>

        <ion-button expand="block" fill="outline" :disabled="envoi" @click="deconnecter">
          Se déconnecter
        </ion-button>
      </section>
    </ion-content>
  </ion-page>
</template>

<style scoped>
.profile {
  width: min(100%, 38rem);
  margin: 0.75rem auto 1.5rem;
}

.state {
  display: grid;
  justify-items: center;
  gap: 0.75rem;
  padding-top: 2rem;
}

.heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

h1 {
  margin-bottom: 0.25rem;
}

.email,
ion-note {
  color: var(--ion-color-medium-shade);
}

.verified {
  flex: 0 0 auto;
  border-radius: 999px;
  padding: 0.35rem 0.65rem;
  color: var(--ion-color-primary-shade);
  background: var(--ion-color-primary-tint);
  font-size: 0.8rem;
  font-weight: 600;
}

form {
  display: grid;
  gap: 0.7rem;
}

fieldset {
  min-width: 0;
  margin: 0.5rem 0;
  padding: 0;
  border: 0;
}

legend {
  margin-bottom: 0.5rem;
  font-size: 1.05rem;
  font-weight: 600;
}

ion-note {
  display: block;
  margin: 0.5rem 1rem;
}

.error {
  color: var(--ion-color-danger);
}

.success {
  color: var(--ion-color-primary-shade);
}
</style>
