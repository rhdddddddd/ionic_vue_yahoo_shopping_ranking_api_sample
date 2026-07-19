import { createRouter, createWebHistory } from '@ionic/vue-router'
import type { RouteRecordRaw } from 'vue-router'
import RankingPage from '../views/RankingPage.vue'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    name: 'Ranking',
    component: RankingPage,
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
