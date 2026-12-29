<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { RouterLink } from 'vue-router'
import StatusBadge from '../components/StatusBadge.vue'
import { retirerAnnonce } from '../services/listingsService'
import {
  changerStatutSignalement,
  listerSignalements,
  type ReportListItem,
} from '../services/reportsService'

const pageSize = 20
const filtres = reactive({
  page: 1,
  status: 'all' as 'all' | 'ouvert' | 'traite' | 'rejete',
})
const signalements = ref<ReportListItem[]>([])
const total = ref(0)
const chargement = ref(true)
const erreur = ref<string | null>(null)
const actionEnCours = ref<string | null>(null)

const nombrePages = computed(() => Math.max(1, Math.ceil(total.value / pageSize)))
const debutResultats = computed(() => (total.value === 0 ? 0 : (filtres.page - 1) * pageSize + 1))
const finResultats = computed(() => Math.min(filtres.page * pageSize, total.value))
const signalementsOuverts = computed(
  () => signalements.value.filter((signalement) => signalement.status === 'ouvert').length,
)

function formaterDate(value: string) {
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(value),
  )
}

function formaterPrix(value: number) {
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(value)
}

async function chargerSignalements() {
  chargement.value = true
  erreur.value = null
  try {
    const result = await listerSignalements(filtres)
    signalements.value = result.items
    total.value = result.total
  } catch (cause) {
    erreur.value =
      cause instanceof Error ? cause.message : 'Impossible de charger les signalements.'
  } finally {
    chargement.value = false
  }
}

function changerFiltre() {
  filtres.page = 1
  void chargerSignalements()
}

function changerPage(direction: -1 | 1) {
  const pageSuivante = filtres.page + direction
  if (pageSuivante < 1 || pageSuivante > nombrePages.value) return
  filtres.page = pageSuivante
  void chargerSignalements()
}

async function traiter(signalement: ReportListItem, status: 'traite' | 'rejete') {
  const actionLabel = status === 'traite' ? 'marquer comme traité' : 'rejeter'
  if (!window.confirm(`Confirmer : ${actionLabel} ce signalement ?`)) return

  actionEnCours.value = `report-${signalement.id}`
  erreur.value = null
  try {
    await changerStatutSignalement(signalement.id, status)
    await chargerSignalements()
  } catch (cause) {
    erreur.value =
      cause instanceof Error ? cause.message : 'Impossible de mettre à jour le signalement.'
  } finally {
    actionEnCours.value = null
  }
}

async function retirerAnnonceSignalee(signalement: ReportListItem) {
  if (
    !window.confirm(
      `Retirer l’annonce « ${signalement.listingTitle} » ? Elle ne sera plus visible sur le mobile.`,
    )
  ) {
    return
  }

  actionEnCours.value = `listing-${signalement.listingId}`
  erreur.value = null
  try {
    await retirerAnnonce(signalement.listingId)
    await chargerSignalements()
  } catch (cause) {
    erreur.value = cause instanceof Error ? cause.message : 'Impossible de retirer cette annonce.'
  } finally {
    actionEnCours.value = null
  }
}

onMounted(() => {
  void chargerSignalements()
})
</script>

<template>
  <section class="moderation-page">
    <div class="page-heading">
      <div>
        <span class="page-eyebrow">MODÉRATION</span>
        <h1>Signalements</h1>
        <p>Examinez les alertes de la communauté et intervenez sur les offres concernées.</p>
      </div>
      <div class="page-heading-mark report-heading-mark" aria-hidden="true">⚑</div>
    </div>

    <div class="moderation-summary report-summary">
      <span class="summary-icon summary-icon-warm">!</span>
      <span><strong>{{ total }}</strong> signalement{{ total > 1 ? 's' : '' }} au total</span>
      <span class="summary-divider"></span>
      <span class="summary-open-count">{{ signalementsOuverts }} ouvert{{ signalementsOuverts > 1 ? 's' : '' }} sur cette page</span>
      <span class="summary-hint">Les signalements ouverts sont affichés en premier.</span>
    </div>

    <div v-if="erreur" class="page-error" role="alert">
      <span>{{ erreur }}</span>
      <button class="button-secondary" type="button" @click="chargerSignalements">Réessayer</button>
    </div>

    <div class="table-card">
      <div class="table-card-heading reports-card-heading">
        <div>
          <h2>Suivi des signalements</h2>
          <p>Consultez le motif, l’annonce et la décision de modération.</p>
        </div>
        <label class="report-filter">
          <span>Statut</span>
          <select v-model="filtres.status" @change="changerFiltre">
            <option value="all">Tous</option>
            <option value="ouvert">Ouverts</option>
            <option value="traite">Traités</option>
            <option value="rejete">Rejetés</option>
          </select>
        </label>
      </div>

      <div v-if="chargement" class="table-state">
        <span class="loading-spinner"></span>
        Chargement des signalements…
      </div>
      <div v-else-if="!erreur && signalements.length === 0" class="table-state empty-state">
        <span class="empty-state-icon">✓</span>
        <strong>Aucun signalement à afficher</strong>
        <span>Les signalements reçus apparaîtront ici.</span>
      </div>
      <div v-else-if="!erreur" class="table-overflow">
        <table class="data-table reports-table">
          <thead>
            <tr>
              <th scope="col">Annonce concernée</th>
              <th scope="col">Motif</th>
              <th scope="col">Signalé par</th>
              <th scope="col">Date</th>
              <th scope="col">Statut</th>
              <th scope="col"><span class="visually-hidden">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="signalement in signalements" :key="signalement.id">
              <td class="report-listing-cell">
                <RouterLink
                  class="report-listing-link"
                  :to="{ name: 'annonces', query: { listing_id: signalement.listingId } }"
                >
                  <strong>{{ signalement.listingTitle }}</strong>
                  <small>{{ signalement.productName }} · {{ formaterPrix(signalement.price) }} Ar / {{ signalement.unit }}</small>
                </RouterLink>
                <StatusBadge :statut="signalement.listingStatus" />
              </td>
              <td class="reason-cell">{{ signalement.reason }}</td>
              <td class="reporter-cell">{{ signalement.reporterName }}</td>
              <td class="date-cell">{{ formaterDate(signalement.createdAt) }}</td>
              <td><StatusBadge :statut="signalement.status" /></td>
              <td>
                <div v-if="signalement.status === 'ouvert'" class="report-actions">
                  <button
                    class="text-action text-action-danger"
                    type="button"
                    :disabled="actionEnCours === `listing-${signalement.listingId}`"
                    @click="retirerAnnonceSignalee(signalement)"
                  >
                    Retirer l’annonce
                  </button>
                  <button
                    class="text-action"
                    type="button"
                    :disabled="actionEnCours === `report-${signalement.id}`"
                    @click="traiter(signalement, 'traite')"
                  >
                    Traité
                  </button>
                  <button
                    class="text-action text-action-muted"
                    type="button"
                    :disabled="actionEnCours === `report-${signalement.id}`"
                    @click="traiter(signalement, 'rejete')"
                  >
                    Rejeter
                  </button>
                </div>
                <span v-else class="resolved-label">Décision enregistrée</span>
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
  </section>
</template>
