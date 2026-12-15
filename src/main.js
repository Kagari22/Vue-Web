import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { startVersionCheck } from './utils/versionCheck'

// https://vue-web-virid.vercel.app/

createApp(App).use(router).mount('#app')
startVersionCheck()
