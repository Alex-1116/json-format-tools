import { createRouter, createWebHashHistory } from 'vue-router'
import FormatView from '@/views/FormatView.vue'
import DiffView from '@/views/DiffView.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'format',
      component: FormatView,
    },
    {
      path: '/diff',
      name: 'diff',
      component: DiffView,
    },
  ],
})

export default router
