import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/agenda',
    },
    {
      path: '/agenda',
      name: 'Agenda',
      component: () => import('../views/AgendaView.vue')
    },
    {
      path: '/eventos/:id',
      name: 'EventoDetalhe',
      component: () => import('../views/EventoDetalheView.vue'),
    },
    {
      path: '/salvos',
      name: 'Salvos',
      component: () => import('../views/SalvosView.vue'),
    },
    {
      path: '/sobre-os-dados',
      name: 'SobreDados',
      component: () => import('../views/SobreDadosView.vue'),
    },
  ],
})

export default router
