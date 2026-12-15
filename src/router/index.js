import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import LinksView from '../views/LinksView.vue'
import OthersView from '../views/OthersView.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomeView,
  },
  {
    path: '/links',
    name: 'Links',
    component: LinksView,
  },
  {
    path: '/others',
    name: 'Others',
    component: OthersView,
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
