/**
 * router/index.ts
 *
 * Manual routes for ./src/pages/*.vue
 */

// Composables
import { createRouter, createWebHistory } from 'vue-router'
import Index from '@/pages/index.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: Index,
    },
    {
      path: '/invoice',
      children: [
        {
          path: '',
          name: 'invoice-list',
          component: () => import('@/pages/invoice/index.vue'),
        },
        {
          path: 'create',
          name: 'invoice-create',
          component: () => import('@/pages/invoice/create.vue'),
        },
        {
          path: ':id',
          name: 'invoice-details',
          component: () => import('@/pages/invoice/[id]/index.vue'),
        },
        {
          path: ':id/edit',
          name: 'invoice-edit',
          component: () => import('@/pages/invoice/[id]/edit.vue'),
        },
        {
          path: ':id/pay',
          name: 'invoice-pay',
          component: () => import('@/pages/invoice/[id]/pay.vue'),
        },
      ],
    },
  ],
})

export default router
