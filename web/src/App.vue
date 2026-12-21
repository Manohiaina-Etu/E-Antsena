<script setup lang="ts">
import { useRoute } from 'vue-router'
import Navbar from './components/Navbar.vue'
import Sidebar from './components/Sidebar.vue'
const route = useRoute()
</script>
<template>
  <Navbar />
  <div style="display: flex; gap: 2rem; padding: 1rem">
    <Sidebar v-if="route.path !== '/connexion'" />
    <main><router-view /></main>
  </div>
</template>
