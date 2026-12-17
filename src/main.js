import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { startVersionListeners } from './utils/versionCheck'

// https://vue-web-virid.vercel.app/

const app = createApp(App).use(router)

router.isReady().then(() => {
  app.mount('#app')
  startVersionListeners()
})
