<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ statut: string }>()

const libelles: Record<string, string> = {
  active: 'Active',
  vendue: 'Vendue',
  retiree: 'Retirée',
  ouverte: 'Ouvert',
  ouvert: 'Ouvert',
  traite: 'Traité',
  rejetee: 'Rejeté',
  rejete: 'Rejeté',
  expired: 'Expirée',
}

const libelle = computed(() => libelles[props.statut] ?? props.statut)
</script>

<template>
  <span class="status-badge" :class="`status-${statut}`">{{ libelle }}</span>
</template>
