import { createRouter, createWebHistory } from 'vue-router'
import { aAccesAdministration, auth, chargerSession, type UserRole } from '../stores/auth'
import DashboardView from '../views/DashboardView.vue'
import ListingsModerationView from '../views/ListingsModerationView.vue'
import ReportsView from '../views/ReportsView.vue'
import UsersManagementView from '../views/UsersManagementView.vue'
import ProductsCatalogView from '../views/ProductsCatalogView.vue'
import LoginView from '../views/LoginView.vue'

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    roles?: UserRole[]
  }
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/connexion', name: 'connexion', component: LoginView },
    {
      path: '/',
      name: 'dashboard',
      component: DashboardView,
      meta: { requiresAuth: true, roles: ['admin', 'moderateur'] },
    },
    {
      path: '/annonces',
      name: 'annonces',
      component: ListingsModerationView,
      meta: { requiresAuth: true, roles: ['admin', 'moderateur'] },
    },
    {
      path: '/signalements',
      name: 'signalements',
      component: ReportsView,
      meta: { requiresAuth: true, roles: ['admin', 'moderateur'] },
    },
    {
      path: '/utilisateurs',
      name: 'utilisateurs',
      component: UsersManagementView,
      meta: { requiresAuth: true, roles: ['admin'] },
    },
    {
      path: '/catalogue',
      name: 'catalogue',
      component: ProductsCatalogView,
      meta: { requiresAuth: true, roles: ['admin'] },
    },
  ],
})

router.beforeEach(async (to) => {
  const sessionVerifiee = await chargerSession()
  if (!sessionVerifiee) {
    return to.meta.requiresAuth ? { name: 'connexion', query: { redirect: to.fullPath } } : true
  }

  if (to.name === 'connexion') {
    if (auth.userId && aAccesAdministration()) return { name: 'dashboard' }
    if (auth.userId) auth.message = 'Ce compte ne possède pas les droits d’administration.'
    return true
  }

  if (!to.meta.requiresAuth) return true
  if (!auth.userId) {
    return { name: 'connexion', query: { redirect: to.fullPath } }
  }

  if (!aAccesAdministration()) {
    auth.message = 'Ce compte ne possède pas les droits d’administration.'
    return { name: 'connexion' }
  }

  if (to.meta.roles && !to.meta.roles.some((role) => auth.roles.includes(role))) {
    auth.message = 'Cette page est réservée aux administrateurs.'
    return { name: 'dashboard' }
  }

  return true
})

export default router
