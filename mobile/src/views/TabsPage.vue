<script setup lang="ts">
import { IonLabel, IonPage, IonRouterOutlet, IonTabBar, IonTabButton, IonTabs } from '@ionic/vue'
</script>
<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet />
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="accueil" href="/tabs/accueil"><ion-label>Accueil</ion-label></ion-tab-button>
        <ion-tab-button tab="recherche" href="/tabs/recherche"><ion-label>Recherche</ion-label></ion-tab-button>
        <ion-tab-button tab="publier" href="/tabs/publier"><ion-label>Publier</ion-label></ion-tab-button>
        <ion-tab-button tab="favoris" href="/tabs/favoris"><ion-label>Favoris</ion-label></ion-tab-button>
        <ion-tab-button tab="profil" href="/tabs/profil"><ion-label>Profil</ion-label></ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>
