import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { checkBeforeMount, startVersionListeners } from './utils/versionCheck'

// https://vue-web-virid.vercel.app/

async function bootstrap() {
  const app = createApp(App).use(router)

  // 并行等待初始路由就绪与限时版本预检：
  // 1) 避免 Vue Router 首次异步解析叠加空挂载过渡动画
  // 2) 若命中旧缓存且存在新版本，在渲染卡片前直接重载，避免出现两次加载
  const [, reloading] = await Promise.all([router.isReady(), checkBeforeMount(350)])
  if (reloading) {
    return
  }

  app.mount('#app')
  startVersionListeners()
}

bootstrap()
