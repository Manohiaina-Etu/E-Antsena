<script setup lang="ts">
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/vue'
</script>

<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Accueil</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <section class="welcome" aria-labelledby="welcome-title">
        <p class="eyebrow">E-Antsena</p>
        <h1 id="welcome-title">Les produits locaux, près de vous</h1>
        <p>Retrouvez bientôt ici les offres publiées par les producteurs et commerçants.</p>
      </section>
    </ion-content>
  </ion-page>
</template>

<style scoped>
.welcome {
  max-width: 34rem;
  margin: 12vh auto 0;
  text-align: center;
}

.eyebrow {
  color: var(--ion-color-primary);
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

h1 {
  margin: 0.5rem 0;
  font-size: clamp(1.7rem, 7vw, 2.5rem);
}

.welcome > p:last-child {
  color: var(--ion-color-medium-shade);
  line-height: 1.6;
}
</style>
