<script setup lang="ts">
import { computed } from 'vue'
import { auth } from '../stores/auth'

const estAdmin = computed(() => auth.roles.includes('admin'))
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar-heading">ESPACE DE TRAVAIL</div>
    <nav class="sidebar-nav" aria-label="Navigation principale">
      <router-link class="nav-link" :to="{ name: 'dashboard' }">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
        </svg>
        <span>Tableau de bord</span>
      </router-link>
      <router-link class="nav-link" :to="{ name: 'annonces' }">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9Z" />
          <path d="m4.5 7.7 7.5 4.4 7.5-4.4M12 12v8.5" />
        </svg>
        <span>Annonces</span>
      </router-link>
      <router-link class="nav-link" :to="{ name: 'signalements' }">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 3 2.8 19h18.4L12 3Z" />
          <path d="M12 9v4m0 3h.01" />
        </svg>
        <span>Signalements</span>
      </router-link>

      <template v-if="estAdmin">
        <div class="sidebar-heading sidebar-heading-spaced">ADMINISTRATION</div>
        <router-link class="nav-link" :to="{ name: 'utilisateurs' }">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="9" cy="8" r="3.5" />
            <path d="M2.8 20v-1.5A4.5 4.5 0 0 1 7.3 14h3.4a4.5 4.5 0 0 1 4.5 4.5V20m1-15.2a3.5 3.5 0 0 1 0 6.5M18 14a4.5 4.5 0 0 1 3.2 4.3V20" />
          </svg>
          <span>Utilisateurs</span>
        </router-link>
        <router-link class="nav-link" :to="{ name: 'catalogue' }">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z" />
            <path d="M4 6v14.5A2.5 2.5 0 0 1 6.5 18H20M8 7h8m-8 4h7" />
          </svg>
          <span>Catalogue</span>
        </router-link>
      </template>
    </nav>

    <div class="sidebar-bottom">
      <div class="sidebar-local-card">
        <span class="local-card-icon" aria-hidden="true">✳</span>
        <div><strong>Le local nous rassemble</strong><span>Au service des filières malgaches</span></div>
      </div>
      <div class="sidebar-caption"><span class="secure-dot"></span> Espace sécurisé</div>
    </div>
  </aside>
</template>
