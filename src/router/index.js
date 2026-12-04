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
    }
  ],
})

export default router
