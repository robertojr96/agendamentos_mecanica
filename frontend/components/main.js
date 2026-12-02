import { createApp } from 'vue'
import { createPinia } from 'pinia'
import PrimeVue from 'primevue/config'
import Aura from '@primeuix/themes/aura'
import { definePreset } from '@primeuix/themes'
import ConfirmationService from 'primevue/confirmationservice'
import ToastService from 'primevue/toastservice'
import 'primeicons/primeicons.css'
import './styles/app.css'
import App from './App.vue'
import router from './router/index.js'

const OficinaPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#fff4ed',
      100: '#fde4d4',
      200: '#fbc5a7',
      300: '#f79c6f',
      400: '#f16935',
      500: '#be3f05',
      600: '#a33504',
      700: '#882b06',
      800: '#6e230b',
      900: '#5a1e0c',
      950: '#310d04',
    },
  },
})

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(PrimeVue, {
  theme: {
    preset: OficinaPreset,
    options: {
      darkModeSelector: false,
    },
  },
})
app.use(ToastService)
app.use(ConfirmationService)

app.mount('#app')
