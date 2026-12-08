import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import i18n from './i18n'
import { configureHttp } from './api/http'
import { useAuth } from './stores/auth'
import './style.css'

const auth = useAuth()

// axios reads the token and language from here; a 401 logs the user out.
configureHttp({
  getToken: () => auth.token.value,
  getLocale: () => i18n.global.locale.value,
  onUnauthorized: () => {
    auth.clear()
    const current = router.currentRoute.value
    if (current.meta.auth) router.push({ name: 'login', query: { redirect: current.fullPath } })
  },
})

createApp(App).use(i18n).use(router).mount('#app')
