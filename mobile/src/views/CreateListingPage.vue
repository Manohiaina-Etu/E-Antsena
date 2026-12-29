<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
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
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/vue'
import PhotoUploader from '../components/PhotoUploader.vue'
import { auth } from '../stores/auth'
import { listingsService } from '../services/listingsService'
import { profileService } from '../services/profileService'
import { referentielService } from '../services/referentielService'
import { storageService } from '../services/storageService'
import type { Commune, Produit, Region } from '../services/referentielService'

const enChargement = ref(true)
const profilAutorise = ref(false)
const erreurChargement = ref(false)
const envoi = ref(false)
const erreur = ref('')
const produitId = ref<number | null>(null)
const produits = ref<Produit[]>([])
const regions = ref<Region[]>([])
const communes = ref<Commune[]>([])
const regionId = ref<number | null>(null)
const communeId = ref<number | null>(null)
const titre = ref('')
const dernierTitreAuto = ref('')
const description = ref('')
const prix = ref('')
const quantite = ref('')
const unite = ref('kg')
const dateDisponibilite = ref(new Date().toISOString().slice(0, 10))
const dureeJours = ref<7 | 14 | 30>(14)
const photos = ref<File[]>([])
const annonceCreeeId = ref<string | null>(null)
const photosEnvoyees = ref(false)
const produitChoisi = computed(() => produits.value.find((item) => item.id === produitId.value))

async function chargerFormulaire(): Promise<void> {
  enChargement.value = true
  erreurChargement.value = false
  try {
    if (!auth.userId) throw new Error('Session requise')
    const [donneesProfil, listeProduits, listeRegions] = await Promise.all([
      profileService.charger(auth.userId),
      referentielService.produits(),
      referentielService.regions(),
    ])

    profilAutorise.value = donneesProfil.roles.some((role) => role === 'producteur' || role === 'commercant')
    produits.value = listeProduits
    regions.value = listeRegions

    if (donneesProfil.profil.commune_id !== null) {
      const commune = await referentielService.commune(donneesProfil.profil.commune_id)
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

function changerProduit(event: CustomEvent<{ value: number | null }>): void {
  const valeur = event.detail.value
  produitId.value = typeof valeur === 'number' ? valeur : null
  if (produitChoisi.value) {
    if (!titre.value.trim() || titre.value === dernierTitreAuto.value) {
      titre.value = produitChoisi.value.nom
      dernierTitreAuto.value = produitChoisi.value.nom
    }
    unite.value = produitChoisi.value.unite_defaut
  }
}

async function changerRegion(event: CustomEvent<{ value: number | null }>): Promise<void> {
  const valeur = event.detail.value
  regionId.value = typeof valeur === 'number' ? valeur : null
  communeId.value = null
  communes.value = []
  erreur.value = ''
  if (regionId.value === null) return
  try {
    communes.value = await referentielService.communes(regionId.value)
  } catch {
    erreur.value = 'Impossible de charger les communes de cette région.'
  }
}

function valider(): string | null {
  if (!auth.userId) return 'Connecte-toi pour publier une annonce.'
  if (!profilAutorise.value) return 'Active le rôle producteur ou commerçant dans ton profil pour publier.'
  if (produitId.value === null) return 'Choisis un produit.'
  if (!titre.value.trim()) return 'Renseigne un titre.'
  if (!Number.isFinite(Number(prix.value)) || Number(prix.value) <= 0) return 'Le prix doit être supérieur à zéro.'
  if (!Number.isFinite(Number(quantite.value)) || Number(quantite.value) <= 0) {
    return 'La quantité doit être supérieure à zéro.'
  }
  if (!unite.value.trim()) return 'Renseigne une unité.'
  if (communeId.value === null) return 'Choisis une région et une commune.'
  if (!dateDisponibilite.value) return 'Choisis une date de disponibilité.'
  if (photos.value.length < 1 || photos.value.length > 5) return 'Ajoute entre une et cinq photos.'
  return null
}

async function envoyerPhotos(listingId: string): Promise<void> {
  if (!auth.userId) throw new Error('Session introuvable')
  await storageService.envoyerPhotosAnnonce(listingId, auth.userId, photos.value)
  photosEnvoyees.value = true
  erreur.value = ''
}

async function publier(): Promise<void> {
  if (envoi.value) return
  erreur.value = valider() ?? ''
  if (erreur.value) return

  envoi.value = true
  try {
    const id = await listingsService.creer({
      sellerId: auth.userId!,
      productId: produitId.value!,
      communeId: communeId.value!,
      titre: titre.value,
      description: description.value,
      prix: Number(prix.value),
      quantite: Number(quantite.value),
      unite: unite.value,
      dateDisponibilite: dateDisponibilite.value,
      dureeJours: dureeJours.value,
    })
    annonceCreeeId.value = id

    try {
      await envoyerPhotos(id)
    } catch {
      erreur.value = 'L’annonce est créée, mais certaines photos n’ont pas été envoyées. Réessaie leur envoi.'
    }
  } catch {
    erreur.value = 'Publication impossible. Vérifie les informations et réessaie.'
  } finally {
    envoi.value = false
  }
}

async function reessayerPhotos(): Promise<void> {
  if (!annonceCreeeId.value || envoi.value) return
  envoi.value = true
  erreur.value = ''
  try {
    await envoyerPhotos(annonceCreeeId.value)
  } catch {
    erreur.value = 'Les photos n’ont pas pu être envoyées. Vérifie ta connexion et réessaie.'
  } finally {
    envoi.value = false
  }
}

function nouvelleAnnonce(): void {
  annonceCreeeId.value = null
  photosEnvoyees.value = false
  produitId.value = null
  titre.value = ''
  dernierTitreAuto.value = ''
  description.value = ''
  prix.value = ''
  quantite.value = ''
  unite.value = 'kg'
  dateDisponibilite.value = new Date().toISOString().slice(0, 10)
  dureeJours.value = 14
  photos.value = []
  erreur.value = ''
}

onMounted(chargerFormulaire)
</script>

<template>
  <ion-page>
    <ion-header>
      <ion-toolbar><ion-title>Publier une annonce</ion-title></ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <main class="create-listing">
        <section v-if="enChargement" class="state" aria-live="polite">
          <ion-spinner name="crescent" />
          <p>Préparation du formulaire…</p>
        </section>

        <section v-else-if="erreurChargement" class="state">
          <p class="error" role="alert">Impossible de préparer le formulaire.</p>
          <ion-button expand="block" @click="chargerFormulaire">Réessayer</ion-button>
        </section>

        <section v-else-if="!profilAutorise" class="state">
          <h1>Publier une offre</h1>
          <p>Pour publier, active le rôle producteur ou commerçant dans ton profil.</p>
          <ion-button expand="block" router-link="/tabs/profil">Ouvrir mon profil</ion-button>
        </section>

        <section v-else-if="annonceCreeeId" class="state result" aria-live="polite">
          <h1>{{ photosEnvoyees ? 'Annonce publiée' : 'Annonce créée' }}</h1>
          <p v-if="photosEnvoyees">Ton annonce et ses photos ont été enregistrées.</p>
          <template v-else>
            <p>Ton annonce est enregistrée. Il reste à envoyer les photos.</p>
            <ion-button expand="block" :disabled="envoi" @click="reessayerPhotos">
              {{ envoi ? 'Envoi…' : 'Réessayer l’envoi des photos' }}
            </ion-button>
          </template>
          <p v-if="erreur" class="error" role="alert">{{ erreur }}</p>
          <ion-button v-if="photosEnvoyees" expand="block" fill="outline" @click="nouvelleAnnonce">
            Publier une autre annonce
          </ion-button>
        </section>

        <form v-else class="listing-form" @submit.prevent="publier">
          <p class="intro">Renseigne ton offre. Le prix est indiqué en ariary par unité.</p>

          <ion-item>
            <ion-select
              v-model="produitId"
              label="Produit"
              label-placement="stacked"
              placeholder="Choisir un produit"
              interface="popover"
              required
              @ion-change="changerProduit"
            >
              <ion-select-option v-for="produit in produits" :key="produit.id" :value="produit.id">
                {{ produit.nom }}
              </ion-select-option>
            </ion-select>
          </ion-item>
          <ion-note v-if="produits.length === 0">Aucun produit n’est encore disponible dans le catalogue.</ion-note>

          <ion-item>
            <ion-input v-model="titre" label="Titre de l’annonce" label-placement="stacked" :maxlength="120" required />
          </ion-item>
          <ion-item>
            <ion-textarea
              v-model="description"
              label="Description (facultative)"
              label-placement="stacked"
              :auto-grow="true"
              :rows="3"
              :maxlength="2000"
            />
          </ion-item>

          <div class="number-fields">
            <ion-item>
              <ion-input
                v-model="prix"
                label="Prix (Ar par unité)"
                label-placement="stacked"
                type="number"
                min="0.01"
                step="0.01"
                inputmode="decimal"
                required
              />
            </ion-item>
            <ion-item>
              <ion-input
                v-model="quantite"
                label="Quantité"
                label-placement="stacked"
                type="number"
                min="0.01"
                step="0.01"
                inputmode="decimal"
                required
              />
            </ion-item>
          </div>
          <ion-item>
            <ion-input v-model="unite" label="Unité" label-placement="stacked" placeholder="kg, litre…" required />
          </ion-item>

          <ion-item>
            <ion-select
              v-model="regionId"
              label="Région"
              label-placement="stacked"
              placeholder="Choisir une région"
              interface="popover"
              required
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
              required
            >
              <ion-select-option v-for="commune in communes" :key="commune.id" :value="commune.id">
                {{ commune.nom }}
              </ion-select-option>
            </ion-select>
          </ion-item>

          <ion-item>
            <ion-input
              v-model="dateDisponibilite"
              label="Disponible à partir du"
              label-placement="stacked"
              type="date"
              required
            />
          </ion-item>
          <ion-item>
            <ion-select v-model="dureeJours" label="Durée de l’annonce" label-placement="stacked" interface="popover">
              <ion-select-option :value="7">7 jours</ion-select-option>
              <ion-select-option :value="14">14 jours (par défaut)</ion-select-option>
              <ion-select-option :value="30">30 jours</ion-select-option>
            </ion-select>
          </ion-item>

          <PhotoUploader v-model="photos" />
          <p v-if="erreur" class="error" role="alert">{{ erreur }}</p>
          <ion-button expand="block" type="submit" :disabled="envoi || produits.length === 0">
            {{ envoi ? 'Publication…' : 'Publier l’annonce' }}
          </ion-button>
        </form>
      </main>
    </ion-content>
  </ion-page>
</template>

<style scoped>
.create-listing {
  width: min(100%, 40rem);
  margin: 0 auto 1.5rem;
}

.state {
  display: grid;
  justify-items: center;
  gap: 0.8rem;
  padding: 2rem 0.5rem;
  text-align: center;
}

.state h1,
.state p {
  margin: 0;
}

.listing-form {
  display: grid;
  gap: 0.7rem;
}

.intro,
ion-note {
  color: var(--ion-color-medium-shade);
}

.number-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem;
}

.error {
  color: var(--ion-color-danger);
}

@media (max-width: 360px) {
  .number-fields {
    grid-template-columns: 1fr;
  }
}
</style>
