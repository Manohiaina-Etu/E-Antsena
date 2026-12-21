import { createRouter, createWebHistory } from 'vue-router'
import { auth, chargerSession } from '../stores/auth'
import DashboardView from '../views/DashboardView.vue'
import ListingsModerationView from '../views/ListingsModerationView.vue'
import ReportsView from '../views/ReportsView.vue'
import UsersManagementView from '../views/UsersManagementView.vue'
import ProductsCatalogView from '../views/ProductsCatalogView.vue'
import LoginView from '../views/LoginView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/connexion', component: LoginView },
    { path: '/', component: DashboardView },
    { path: '/annonces', component: ListingsModerationView },
    { path: '/signalements', component: ReportsView },
    { path: '/utilisateurs', component: UsersManagementView },
    { path: '/catalogue', component: ProductsCatalogView },
  ],
})

router.beforeEach(async (to) => {
  if (to.path === '/connexion') return true
  await chargerSession()
  return auth.roles.some((r) => r === 'admin' || r === 'moderateur') ? true : '/connexion'
})

export default router
