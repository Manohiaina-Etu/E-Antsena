<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'
import { aAccesAdministration, auth, chargerSession, effacerSession } from '../stores/auth'

const route = useRoute()
const router = useRouter()
const email = ref('')
const motDePasse = ref('')
const erreur = ref<string | null>(null)
const enCours = ref(false)
const message = computed(() => erreur.value ?? auth.message)

async function connecter() {
  if (enCours.value) return

  enCours.value = true
  erreur.value = null
  auth.message = null

  const { error } = await supabase.auth.signInWithPassword({
    email: email.value.trim(),
    password: motDePasse.value,
  })

  if (error) {
    erreur.value = 'E-mail ou mot de passe incorrect.'
    enCours.value = false
    return
  }

  const sessionVerifiee = await chargerSession()
  if (!sessionVerifiee) {
    enCours.value = false
    return
  }

  if (!auth.userId || !aAccesAdministration()) {
    auth.message = 'Ce compte ne possède pas les droits d’administration.'
    enCours.value = false
    return
  }

  const destination = route.query.redirect
  const cheminSecurise =
    typeof destination === 'string' && destination.startsWith('/') && !destination.startsWith('//')
      ? destination
      : '/'
  await router.replace(cheminSecurise)
  enCours.value = false
}

async function changerDeCompte() {
  if (enCours.value) return
  enCours.value = true
  erreur.value = null

  const { error } = await supabase.auth.signOut()
  if (error) {
    erreur.value = 'Impossible de fermer cette session. Réessayez.'
    enCours.value = false
    return
  }

  effacerSession()
  motDePasse.value = ''
  enCours.value = false
}
</script>

<template>
  <main class="login-page">
    <section class="login-panel">
      <div class="login-panel-inner">
        <a class="brand-lockup" href="/" aria-label="E-Antsena, accueil">
          <span class="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 40 40" fill="none">
              <path d="M20 32V17" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
              <path
                d="M20 20C10.8 20 8 14.3 8 8c7.4 0 13.3 2.5 13.3 9.2M20 25c9.2 0 12-5.7 12-12-7.4 0-13.3 2.5-13.3 9.2"
                stroke="currentColor"
                stroke-width="2.4"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </span>
          <span class="brand-copy">
            <strong>E-Antsena</strong>
            <small>Le marché près de vous</small>
          </span>
        </a>

        <div class="login-content">
          <span class="eyebrow"><span class="eyebrow-dot"></span> Espace de gestion</span>
          <h1>Bienvenue dans votre espace.</h1>
          <p class="login-intro">
            Connectez-vous pour accompagner les producteurs et faire vivre les marchés locaux.
          </p>

          <form class="login-form" @submit.prevent="connecter">
            <label for="email">Adresse e-mail</label>
            <div class="input-wrap">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
                <path d="m4.5 7 7.5 6 7.5-6" />
              </svg>
              <input
                id="email"
                v-model="email"
                type="email"
                placeholder="nom@exemple.mg"
                autocomplete="username"
                required
              />
            </div>

            <label for="password">Mot de passe</label>
            <div class="input-wrap">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="4.5" y="10" width="15" height="10" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v2" />
              </svg>
              <input
                id="password"
                v-model="motDePasse"
                type="password"
                placeholder="Votre mot de passe"
                autocomplete="current-password"
                required
              />
            </div>

            <p v-if="message" class="login-alert" role="alert">{{ message }}</p>
            <button
              v-if="auth.userId"
              class="login-switch-account"
              type="button"
              :disabled="enCours"
              @click="changerDeCompte"
            >
              {{ enCours ? 'Déconnexion…' : 'Se déconnecter et changer de compte' }}
            </button>

            <button class="login-submit" type="submit" :disabled="enCours">
              <span>{{ enCours ? 'Connexion en cours…' : 'Se connecter' }}</span>
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 12h14m-6-6 6 6-6 6" />
              </svg>
            </button>
          </form>

          <div class="login-security">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 3 5 6v5c0 4.6 2.9 8.2 7 10 4.1-1.8 7-5.4 7-10V6l-7-3Z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
            <span>Accès réservé à l’équipe de modération et d’administration.</span>
          </div>
        </div>

        <footer class="login-footer">© {{ new Date().getFullYear() }} E-Antsena · Madagascar</footer>
      </div>
    </section>

    <aside class="market-panel" aria-label="E-Antsena accompagne les marchés locaux">
      <div class="market-glow market-glow-one"></div>
      <div class="market-glow market-glow-two"></div>
      <div class="market-panel-content">
        <div class="market-topline">
          <span class="market-live-dot"></span>
          <span>Ensemble, faisons grandir les circuits courts</span>
        </div>

        <div class="market-story">
          <span class="market-kicker">Du champ au marché</span>
          <h2>Les bonnes rencontres font les belles récoltes.</h2>
          <p>
            E-Antsena rapproche les producteurs malgaches, les commerçants et les acheteurs autour
            de produits locaux.
          </p>
        </div>

        <div class="market-art" aria-hidden="true">
          <div class="sun-disc"></div>
          <div class="field field-back"></div>
          <div class="field field-front"></div>
          <div class="market-product product-tomato">🍅</div>
          <div class="market-product product-leaf">🥬</div>
          <div class="market-product product-rice">🌾</div>
          <div class="harvest-card">
            <span class="harvest-icon">✳</span>
            <span><strong>Produits d’ici</strong><small>Valeur locale, lien direct</small></span>
            <span class="harvest-arrow">↗</span>
          </div>
          <span class="art-caption">Cultivons les échanges de proximité.</span>
        </div>

        <div class="market-bottomline">
          <span>Analamanga</span><i></i><span>Vakinankaratra</span><i></i><span>Et partout à Madagascar</span>
        </div>
      </div>
      <span class="market-watermark" aria-hidden="true">EA</span>
    </aside>
  </main>
</template>
