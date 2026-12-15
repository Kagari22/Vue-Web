import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import LinksView from '../views/LinksView.vue'
import OthersView from '../views/OthersView.vue'
import NotFoundView from '../views/NotFoundView.vue'

const SITE_TITLE = "Kagari's Web"

const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomeView,
    meta: { title: `首页 - ${SITE_TITLE}` },
  },
  {
    path: '/links',
    name: 'Links',
    component: LinksView,
    meta: { title: `常用链接 - ${SITE_TITLE}` },
  },
  {
    path: '/others',
    name: 'Others',
    component: OthersView,
    meta: { title: `其他资料 - ${SITE_TITLE}` },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: NotFoundView,
    meta: { title: `页面未找到 - ${SITE_TITLE}` },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.afterEach((to) => {
  document.title = to.meta?.title || SITE_TITLE
})

export default router
