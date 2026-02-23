import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/',
    component: () => import('@/layouts/DashboardLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue')
      },
      {
        path: 'users',
        name: 'Users',
        component: () => import('@/views/Users.vue'),
        meta: { roles: ['admin', 'manager'] }
      },
      {
        path: 'karyawan',
        name: 'Karyawan',
        component: () => import('@/views/Karyawan.vue'),
        meta: { roles: ['admin', 'manager'] }
      },
      {
        path: 'kategori-menu',
        name: 'KategoriMenu',
        component: () => import('@/views/KategoriMenu.vue'),
        meta: { roles: ['admin', 'manager'] }
      },
      {
        path: 'menu',
        name: 'Menu',
        component: () => import('@/views/Menu.vue'),
        meta: { roles: ['admin', 'manager'] }
      },
      {
        path: 'meja',
        name: 'Meja',
        component: () => import('@/views/Meja.vue')
      },
      {
        path: 'pesanan',
        name: 'Pesanan',
        component: () => import('@/views/Pesanan.vue')
      },
      {
        path: 'transaksi',
        name: 'Transaksi',
        component: () => import('@/views/Transaksi.vue'),
        meta: { roles: ['admin', 'manager', 'kasir'] }
      },
      {
        path: 'pembayaran',
        name: 'Pembayaran',
        component: () => import('@/views/Pembayaran.vue'),
        meta: { roles: ['admin', 'manager', 'kasir'] }
      },
      {
        path: 'stok-harian',
        name: 'StokHarian',
        component: () => import('@/views/StokHarian.vue')
      }
    ]
  },
  {
    path: '/resi/:id',
    name: 'CetakResi',
    component: () => import('@/views/CetakResi.vue'),
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login')
  } else if (to.meta.requiresGuest && authStore.isAuthenticated) {
    next('/')
  } else if (to.meta.roles && !to.meta.roles.includes(authStore.user?.role)) {
    next('/')
  } else {
    next()
  }
})

export default router
