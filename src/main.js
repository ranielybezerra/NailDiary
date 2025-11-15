import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

// Importa estilos globais
import './styles/base.css'
import './styles/variables.css'
import './styles/responsive.css'

const app = createApp(App)
app.use(router)
app.mount('#app')
