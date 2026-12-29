<script setup lang="ts">
import { useRoute } from 'vue-router'
import Navbar from './components/Navbar.vue'
import Sidebar from './components/Sidebar.vue'
import { aAccesAdministration, auth } from './stores/auth'

const route = useRoute()
</script>
<template>
  <router-view v-if="route.name === 'connexion'" />
  <div v-else class="app-shell">
    <Navbar />
    <div class="app-frame">
      <Sidebar v-if="auth.userId && aAccesAdministration()" />
      <main class="page-content">
        <div class="page-content-inner">
          <router-view />
        </div>
      </main>
    </div>
  </div>
</template>
