<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/vue'
import { supabase } from '../lib/supabase'

const message = ref('Chargement...')

onMounted(async () => {
  const { count, error } = await supabase
    .from('regions')
    .select('*', { count: 'exact', head: true })
  message.value = error ? `Erreur : ${error.message}` : `${count} régions trouvées`
})
</script>
<template>
  <ion-page>
    <ion-header><ion-toolbar><ion-title>Accueil</ion-title></ion-toolbar></ion-header>
    <ion-content class="ion-padding">{{ message }}</ion-content>
  </ion-page>
</template>