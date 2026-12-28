import { createRouter, createWebHistory } from '@ionic/vue-router'
import TabsPage from '../views/TabsPage.vue'
import { auth, initialiserAuth, synchroniserSession } from '../stores/auth'
import { supabase } from '../lib/supabase'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/tabs/accueil' },
    { path: '/tabs/', component: TabsPage, children: [
      { path: '', redirect: '/tabs/accueil' },
      { path: 'accueil', component: () => import('../views/HomePage.vue') },
      { path: 'recherche', component: () => import('../views/SearchPage.vue') },
      { path: 'publier', component: () => import('../views/CreateListingPage.vue'), meta: { requiresAuth: true } },
      { path: 'favoris', component: () => import('../views/FavoritesPage.vue'), meta: { requiresAuth: true } },
      { path: 'profil', component: () => import('../views/ProfilePage.vue'), meta: { requiresAuth: true } },
    ] },
    { path: '/connexion', component: () => import('../views/AuthPage.vue') },
    { path: '/annonces/:id', component: () => import('../views/ListingDetailPage.vue') },
    { path: '/annonces/:id/modifier', component: () => import('../views/EditListingPage.vue') },
    { path: '/mes-annonces', component: () => import('../views/MyListingsPage.vue'), meta: { requiresAuth: true } },
  ],
})

router.beforeEach(async (to) => {
  await initialiserAuth()

  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)
  if (requiresAuth || to.path === '/connexion') {
    const { data, error } = await supabase.auth.getSession()
    if (!error) await synchroniserSession(data.session)
  }

  if (requiresAuth && !auth.userId) {
    return { path: '/connexion', query: { redirect: to.fullPath } }
  }

  if (to.path === '/connexion' && auth.userId) {
    const requested = typeof to.query.redirect === 'string' ? to.query.redirect : '/tabs/profil'
    return requested.startsWith('/') && !requested.startsWith('//') ? requested : '/tabs/profil'
  }

  return true
})

export default router
