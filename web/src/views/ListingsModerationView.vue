<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import StatusBadge from '../components/StatusBadge.vue'
import {
  listerAnnonces,
  listerOptionsAnnonces,
  obtenirAnnonce,
  reactiverAnnonce,
  retirerAnnonce,
  type ListingDetails,
  type ListingFiltersOptions,
  type ListingListItem,
} from '../services/listingsService'

const route = useRoute()
const router = useRouter()
const pageSize = 20
const filtres = reactive({
  page: 1,
  status: 'all' as 'all' | 'active' | 'vendue' | 'retiree',
  expiration: 'all' as 'all' | 'active' | 'expired',
  productId: null as number | null,
  regionId: null as number | null,
  search: '',
})
const recherche = ref('')
const options = ref<ListingFiltersOptions>({ products: [], regions: [] })
const annonces = ref<ListingListItem[]>([])
const total = ref(0)
const chargement = ref(true)
const chargementOptions = ref(true)
const erreur = ref<string | null>(null)
const erreurOptions = ref<string | null>(null)
const actionEnCours = ref<string | null>(null)
const annonceSelectionnee = ref<ListingDetails | null>(null)
const chargementDetail = ref(false)
const erreurDetail = ref<string | null>(null)
const detailsDialog = ref<HTMLDialogElement | null>(null)

const nombrePages = computed(() => Math.max(1, Math.ceil(total.value / pageSize)))
const debutResultats = computed(() => (total.value === 0 ? 0 : (filtres.page - 1) * pageSize + 1))
const finResultats = computed(() => Math.min(filtres.page * pageSize, total.value))

function formaterDate(value: string) {
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(new Date(value))
}

function formaterPrix(value: number) {
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(value)
}

function estExpiree(annonce: ListingListItem) {
  return new Date(annonce.expiresAt).getTime() <= Date.now()
}

async function chargerOptions() {
  chargementOptions.value = true
  erreurOptions.value = null
  try {
    options.value = await listerOptionsAnnonces()
  } catch (cause) {
    erreurOptions.value =
      cause instanceof Error ? cause.message : 'Impossible de charger les filtres.'
  } finally {
    chargementOptions.value = false
  }
}

async function chargerAnnonces() {
  chargement.value = true
  erreur.value = null
  try {
    const result = await listerAnnonces(filtres)
    annonces.value = result.items
    total.value = result.total
  } catch (cause) {
    erreur.value = cause instanceof Error ? cause.message : 'Impossible de charger les annonces.'
  } finally {
    chargement.value = false
  }
}

function appliquerFiltres() {
  filtres.page = 1
  filtres.search = recherche.value.trim()
  void chargerAnnonces()
}

function changerPage(direction: -1 | 1) {
  const pageSuivante = filtres.page + direction
  if (pageSuivante < 1 || pageSuivante > nombrePages.value) return
  filtres.page = pageSuivante
  void chargerAnnonces()
}

async function ouvrirDetails(id: string) {
  annonceSelectionnee.value = null
  erreurDetail.value = null
  chargementDetail.value = true
  if (!detailsDialog.value?.open) detailsDialog.value?.showModal()

  try {
    annonceSelectionnee.value = await obtenirAnnonce(id)
    if (!annonceSelectionnee.value) erreurDetail.value = 'Cette annonce est introuvable.'
  } catch (cause) {
    erreurDetail.value =
      cause instanceof Error ? cause.message : 'Impossible de charger le détail de l’annonce.'
  } finally {
    chargementDetail.value = false
  }
}

async function retirer(id: string, titre: string) {
  if (!window.confirm(`Retirer l’annonce « ${titre} » ? Elle ne sera plus visible sur le mobile.`)) {
    return
  }

  actionEnCours.value = id
  erreur.value = null
  try {
    await retirerAnnonce(id)
    await chargerAnnonces()
    if (annonceSelectionnee.value?.id === id) annonceSelectionnee.value = await obtenirAnnonce(id)
  } catch (cause) {
    erreur.value = cause instanceof Error ? cause.message : 'Impossible de retirer cette annonce.'
  } finally {
    actionEnCours.value = null
  }
}

async function reactiver(id: string, titre: string, expiresAt: string) {
  const estExpiree = new Date(expiresAt).getTime() <= Date.now()
  if (
    estExpiree &&
    !window.confirm(
      `L’annonce « ${titre} » a expiré. La réactiver et prolonger sa visibilité de 14 jours ?`,
    )
  ) {
    return
  }

  actionEnCours.value = id
  erreur.value = null
  try {
    await reactiverAnnonce(id, estExpiree)
    await chargerAnnonces()
    if (annonceSelectionnee.value?.id === id) annonceSelectionnee.value = await obtenirAnnonce(id)
  } catch (cause) {
    erreur.value = cause instanceof Error ? cause.message : 'Impossible de réactiver cette annonce.'
  } finally {
    actionEnCours.value = null
  }
}

function fermerDetails() {
  annonceSelectionnee.value = null
  if (typeof route.query.listing_id === 'string') {
    const query = { ...route.query }
    delete query.listing_id
    void router.replace({ name: 'annonces', query })
  }
}

watch(
  () => route.query.listing_id,
  (id) => {
    if (typeof id === 'string') void ouvrirDetails(id)
  },
)

onMounted(() => {
  void chargerOptions()
  void chargerAnnonces()
  if (typeof route.query.listing_id === 'string') {
    void ouvrirDetails(route.query.listing_id)
  }
})
</script>

<template>
  <section class="moderation-page">
    <div class="page-heading">
      <div>
        <span class="page-eyebrow">MODÉRATION</span>
        <h1>Annonces</h1>
        <p>Consultez les offres publiées et veillez à la qualité du marché local.</p>
      </div>
      <div class="page-heading-mark" aria-hidden="true">▧</div>
    </div>

    <div class="moderation-summary">
      <span class="summary-icon">✳</span>
      <span><strong>{{ total }}</strong> annonce{{ total > 1 ? 's' : '' }} correspondant aux filtres</span>
      <span class="summary-divider"></span>
      <span class="summary-hint">Les annonces retirées restent consultables ici.</span>
    </div>

    <form class="filter-card" @submit.prevent="appliquerFiltres">
      <label class="search-field">
        <span>Rechercher par titre</span>
        <span class="search-input-wrap">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="10.8" cy="10.8" r="6.8" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <input v-model="recherche" type="search" placeholder="Ex. : récolte de carottes" />
        </span>
      </label>
      <label>
        <span>Statut</span>
        <select v-model="filtres.status" @change="appliquerFiltres">
          <option value="all">Tous les statuts</option>
          <option value="active">Active</option>
          <option value="vendue">Vendue</option>
          <option value="retiree">Retirée</option>
        </select>
      </label>
      <label>
        <span>Expiration</span>
        <select v-model="filtres.expiration" @change="appliquerFiltres">
          <option value="all">Toutes</option>
          <option value="active">Non expirées</option>
          <option value="expired">Expirées</option>
        </select>
      </label>
      <label>
        <span>Produit</span>
        <select v-model="filtres.productId" :disabled="chargementOptions" @change="appliquerFiltres">
          <option :value="null">Tous les produits</option>
          <option v-for="product in options.products" :key="product.id" :value="product.id">
            {{ product.name }}
          </option>
        </select>
      </label>
      <label>
        <span>Région</span>
        <select v-model="filtres.regionId" :disabled="chargementOptions" @change="appliquerFiltres">
          <option :value="null">Toutes les régions</option>
          <option v-for="region in options.regions" :key="region.id" :value="region.id">
            {{ region.name }}
          </option>
        </select>
      </label>
      <button class="filter-submit" type="submit">Filtrer</button>
    </form>
    <p v-if="erreurOptions" class="inline-warning" role="status">{{ erreurOptions }}</p>
    <div v-if="erreur" class="page-error" role="alert">
      <span>{{ erreur }}</span>
      <button class="button-secondary" type="button" @click="chargerAnnonces">Réessayer</button>
    </div>

    <div class="table-card">
      <div class="table-card-heading">
        <div>
          <h2>Offres publiées</h2>
          <p>Les plus récentes apparaissent en premier.</p>
        </div>
        <span class="table-result-count">{{ total }} résultat{{ total > 1 ? 's' : '' }}</span>
      </div>

      <div v-if="chargement" class="table-state">
        <span class="loading-spinner"></span>
        Chargement des annonces…
      </div>
      <div v-else-if="!erreur && annonces.length === 0" class="table-state empty-state">
        <span class="empty-state-icon">⌕</span>
        <strong>Aucune annonce trouvée</strong>
        <span>Essayez de modifier les filtres de recherche.</span>
      </div>
      <div v-else-if="!erreur" class="table-overflow">
        <table class="data-table listings-table">
          <thead>
            <tr>
              <th scope="col">Annonce</th>
              <th scope="col">Vendeur</th>
              <th scope="col">Prix / quantité</th>
              <th scope="col">Localisation</th>
              <th scope="col">Statut</th>
              <th scope="col">Signalements</th>
              <th scope="col">Publication</th>
              <th scope="col"><span class="visually-hidden">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="annonce in annonces" :key="annonce.id">
              <td>
                <button class="listing-title-button" type="button" @click="ouvrirDetails(annonce.id)">
                  <span class="listing-thumb">
                    <img v-if="annonce.photoUrl" :src="annonce.photoUrl" alt="" loading="lazy" />
                    <span v-else aria-hidden="true">🥬</span>
                  </span>
                  <span class="listing-title-copy">
                    <strong>{{ annonce.title }}</strong>
                    <small>{{ annonce.productName }}</small>
                  </span>
                </button>
              </td>
              <td class="seller-cell">{{ annonce.sellerName }}</td>
              <td>
                <strong class="price-value">{{ formaterPrix(annonce.price) }} Ar</strong>
                <small class="cell-subline">{{ annonce.quantity }} {{ annonce.unit }}</small>
              </td>
              <td>
                <strong class="location-main">{{ annonce.communeName }}</strong>
                <small class="cell-subline">{{ annonce.regionName }}</small>
              </td>
              <td>
                <StatusBadge :statut="annonce.status" />
                <span v-if="estExpiree(annonce)" class="expired-label">Expirée</span>
              </td>
              <td>
                <button
                  class="report-count"
                  :class="{ 'report-count-alert': annonce.reportCount > 0 }"
                  type="button"
                  :aria-label="`${annonce.reportCount} signalement(s), voir le détail`"
                  @click="ouvrirDetails(annonce.id)"
                >
                  <span aria-hidden="true">⚑</span> {{ annonce.reportCount }}
                </button>
              </td>
              <td class="date-cell">{{ formaterDate(annonce.createdAt) }}</td>
              <td>
                <div class="row-actions">
                  <button
                    class="icon-button"
                    type="button"
                    :aria-label="`Voir ${annonce.title}`"
                    title="Voir le détail"
                    @click="ouvrirDetails(annonce.id)"
                  >
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M2.5 12s3.3-6 9.5-6 9.5 6 9.5 6-3.3 6-9.5 6-9.5-6-9.5-6Z" />
                      <circle cx="12" cy="12" r="2.5" />
                    </svg>
                  </button>
                  <button
                    v-if="annonce.status === 'retiree'"
                    class="icon-button action-restore"
                    type="button"
                    :disabled="actionEnCours === annonce.id"
                    :aria-label="`Réactiver ${annonce.title}`"
                    title="Réactiver"
                    @click="reactiver(annonce.id, annonce.title, annonce.expiresAt)"
                  >
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M20 7v5h-5M4 17v-5h5" />
                      <path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2" />
                    </svg>
                  </button>
                  <button
                    v-else
                    class="icon-button action-remove"
                    type="button"
                    :disabled="actionEnCours === annonce.id"
                    :aria-label="`Retirer ${annonce.title}`"
                    title="Retirer"
                    @click="retirer(annonce.id, annonce.title)"
                  >
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M4 7h16m-10 4v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="!chargement && total > 0" class="pagination-bar">
        <span>Affichage de <strong>{{ debutResultats }}–{{ finResultats }}</strong> sur {{ total }}</span>
        <div class="pagination-controls">
          <button
            class="button-secondary pagination-button"
            type="button"
            :disabled="filtres.page <= 1"
            @click="changerPage(-1)"
          >
            Précédent
          </button>
          <span>Page {{ filtres.page }} / {{ nombrePages }}</span>
          <button
            class="button-secondary pagination-button"
            type="button"
            :disabled="filtres.page >= nombrePages"
            @click="changerPage(1)"
          >
            Suivant
          </button>
        </div>
      </div>
    </div>

    <dialog ref="detailsDialog" class="detail-dialog" @close="fermerDetails">
      <div class="detail-dialog-head">
        <div>
          <span class="page-eyebrow">FICHE DE MODÉRATION</span>
          <h2>Détail de l’annonce</h2>
        </div>
        <button class="dialog-close" type="button" aria-label="Fermer" @click="detailsDialog?.close()">
          ×
        </button>
      </div>
      <div v-if="chargementDetail" class="table-state">
        <span class="loading-spinner"></span>
        Chargement du détail…
      </div>
      <div v-else-if="erreurDetail" class="page-error detail-error" role="alert">{{ erreurDetail }}</div>
      <div v-else-if="annonceSelectionnee" class="detail-content">
        <div v-if="annonceSelectionnee.photos.length" class="detail-photos">
          <img
            v-for="(photo, index) in annonceSelectionnee.photos"
            :key="photo"
            :src="photo"
            :alt="`Photo ${index + 1} de ${annonceSelectionnee.title}`"
          />
        </div>
        <div class="detail-title-row">
          <div>
            <span class="detail-product">{{ annonceSelectionnee.productName }}</span>
            <h3>{{ annonceSelectionnee.title }}</h3>
          </div>
          <StatusBadge :statut="annonceSelectionnee.status" />
        </div>
        <p v-if="annonceSelectionnee.description" class="detail-description">
          {{ annonceSelectionnee.description }}
        </p>
        <div class="detail-facts">
          <div><small>Prix unitaire</small><strong>{{ formaterPrix(annonceSelectionnee.price) }} Ar / {{ annonceSelectionnee.unit }}</strong></div>
          <div><small>Quantité</small><strong>{{ annonceSelectionnee.quantity }} {{ annonceSelectionnee.unit }}</strong></div>
          <div><small>Commune</small><strong>{{ annonceSelectionnee.communeName }}, {{ annonceSelectionnee.regionName }}</strong></div>
          <div><small>Disponible à partir du</small><strong>{{ formaterDate(annonceSelectionnee.availableFrom) }}</strong></div>
          <div><small>Publiée le</small><strong>{{ formaterDate(annonceSelectionnee.createdAt) }}</strong></div>
          <div><small>Expire le</small><strong>{{ formaterDate(annonceSelectionnee.expiresAt) }}</strong></div>
        </div>
        <section class="seller-card">
          <div class="seller-card-avatar">{{ annonceSelectionnee.sellerName.slice(0, 1).toUpperCase() }}</div>
          <div class="seller-card-info">
            <strong>{{ annonceSelectionnee.sellerName }}</strong>
            <span v-if="annonceSelectionnee.sellerVerified" class="verified-label">✓ Profil vérifié</span>
            <small>Identifiant : {{ annonceSelectionnee.sellerId }}</small>
          </div>
          <div class="seller-phone">
            <small>Téléphone (réservé à la modération)</small>
            <strong>{{ annonceSelectionnee.sellerPhone ?? 'Non renseigné' }}</strong>
          </div>
        </section>
        <section class="detail-reports">
          <div class="detail-section-heading">
            <h4>Historique des signalements</h4>
            <span>{{ annonceSelectionnee.reports.length }}</span>
          </div>
          <p v-if="annonceSelectionnee.reports.length === 0" class="detail-no-reports">
            Aucun signalement pour cette annonce.
          </p>
          <div v-for="signalement in annonceSelectionnee.reports" :key="signalement.id" class="history-report">
            <div>
              <strong>{{ signalement.reason }}</strong>
              <small>{{ signalement.reporterName }} · {{ formaterDate(signalement.createdAt) }}</small>
            </div>
            <StatusBadge :statut="signalement.status" />
          </div>
        </section>
        <div class="detail-actions">
          <button
            v-if="annonceSelectionnee.status === 'retiree'"
            class="button-primary"
            :disabled="actionEnCours === annonceSelectionnee.id"
            type="button"
            @click="
              reactiver(
                annonceSelectionnee.id,
                annonceSelectionnee.title,
                annonceSelectionnee.expiresAt,
              )
            "
          >
            Réactiver l’annonce
          </button>
          <button
            v-else
            class="button-danger"
            :disabled="actionEnCours === annonceSelectionnee.id"
            type="button"
            @click="retirer(annonceSelectionnee.id, annonceSelectionnee.title)"
          >
            Retirer l’annonce
          </button>
        </div>
      </div>
    </dialog>
  </section>
</template>
