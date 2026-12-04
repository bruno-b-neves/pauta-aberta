import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

import '@fontsource/noto-sans/400.css';
import '@fontsource/noto-sans/700.css';
import './assets/styles/tokens.css';
import './assets/styles/global.css';

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')
