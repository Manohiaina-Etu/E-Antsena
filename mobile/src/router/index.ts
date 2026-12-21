import { createRouter, createWebHistory } from '@ionic/vue-router'
import TabsPage from '../views/TabsPage.vue'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/tabs/accueil' },
    { path: '/tabs/', component: TabsPage, children: [
      { path: '', redirect: '/tabs/accueil' },
      { path: 'accueil', component: () => import('../views/HomePage.vue') },
      { path: 'recherche', component: () => import('../views/SearchPage.vue') },
      { path: 'publier', component: () => import('../views/CreateListingPage.vue') },
      { path: 'favoris', component: () => import('../views/FavoritesPage.vue') },
      { path: 'profil', component: () => import('../views/ProfilePage.vue') },
    ] },
    { path: '/connexion', component: () => import('../views/AuthPage.vue') },
    { path: '/annonces/:id', component: () => import('../views/ListingDetailPage.vue') },
    { path: '/annonces/:id/modifier', component: () => import('../views/EditListingPage.vue') },
    { path: '/mes-annonces', component: () => import('../views/MyListingsPage.vue') },
  ],
})
