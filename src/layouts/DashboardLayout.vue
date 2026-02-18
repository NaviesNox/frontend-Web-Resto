<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Navbar -->
    <nav class="bg-white shadow-md sticky top-0 z-50 border-b-4 border-red-600">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <div class="flex items-center">
            <!-- Mobile menu button -->
            <button 
              @click="mobileMenuOpen = !mobileMenuOpen"
              class="lg:hidden p-2 rounded-md text-gray-700 hover:bg-red-50 mr-2"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path v-if="!mobileMenuOpen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
                <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
            <h1 class="text-xl sm:text-2xl font-bold text-red-600">RestoApp</h1>
          </div>
          
          <div class="flex items-center space-x-2 sm:space-x-4">
            <div class="hidden sm:block text-right">
              <p class="text-sm font-semibold text-gray-800">{{ authStore.user?.username }}</p>
              <p class="text-xs text-gray-500 uppercase">{{ authStore.user?.role }}</p>
            </div>
            <button @click="authStore.logout()" class="btn btn-secondary text-xs sm:text-sm px-3 py-1.5 sm:px-4 sm:py-2">
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>

    <!-- Mobile Menu Overlay -->
    <div 
      v-if="mobileMenuOpen" 
      @click="mobileMenuOpen = false"
      class="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
    ></div>

    <div class="flex">
      <!-- Sidebar Desktop -->
      <aside class="hidden lg:block w-64 bg-white shadow-md min-h-screen sticky top-16">
        <nav class="mt-5 px-2">
          <router-link
            to="/"
            class="nav-link"
            :class="{ 'nav-link-active': $route.path === '/' }"
          >
            <BarChart3 class="w-5 h-5 inline-block mr-2" /> Dashboard
          </router-link>
          
          <template v-if="canAccess(['admin', 'manager'])">
            <div class="mt-4 mb-2 px-4 text-xs font-semibold text-gray-500 uppercase">Management</div>
            <router-link to="/users" class="nav-link">
              <Users class="w-5 h-5 inline-block mr-2" /> Users
            </router-link>
            <router-link to="/karyawan" class="nav-link">
              <Briefcase class="w-5 h-5 inline-block mr-2" /> Karyawan
            </router-link>
            <router-link to="/kategori-menu" class="nav-link">
              <Folder class="w-5 h-5 inline-block mr-2" /> Kategori Menu
            </router-link>
            <router-link to="/menu" class="nav-link">
              <ShoppingBag class="w-5 h-5 inline-block mr-2" /> Menu
            </router-link>
          </template>
          
          <div class="mt-4 mb-2 px-4 text-xs font-semibold text-gray-500 uppercase">Operations</div>
          <router-link to="/meja" class="nav-link">
            <Table class="w-5 h-5 inline-block mr-2" /> Meja
          </router-link>
          <router-link to="/pesanan" class="nav-link">
            <FileText class="w-5 h-5 inline-block mr-2" /> Pesanan
          </router-link>
          
          <template v-if="canAccess(['admin', 'manager', 'kasir'])">
            <router-link to="/transaksi" class="nav-link">
              <Banknote class="w-5 h-5 inline-block mr-2" /> Transaksi
            </router-link>
            <router-link to="/pembayaran" class="nav-link">
              <CreditCard class="w-5 h-5 inline-block mr-2" /> Pembayaran
            </router-link>
          </template>

          <router-link to="/stok-harian" class="nav-link">
            <Package class="w-5 h-5 inline-block mr-2" /> Stok Harian
          </router-link>
        </nav>
      </aside>

      <!-- Sidebar Mobile -->
      <aside 
        :class="[
          'fixed top-16 left-0 w-64 bg-white shadow-xl min-h-screen z-40 transform transition-transform duration-300 lg:hidden',
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        ]"
      >
        <nav class="mt-5 px-2 pb-20">
          <router-link
            to="/"
            @click="mobileMenuOpen = false"
            class="nav-link"
            :class="{ 'nav-link-active': $route.path === '/' }"
          >
            <BarChart3 class="w-5 h-5 inline-block mr-2" /> Dashboard
          </router-link>
          
          <template v-if="canAccess(['admin', 'manager'])">
            <div class="mt-4 mb-2 px-4 text-xs font-semibold text-gray-500 uppercase">Management</div>
            <router-link to="/users" @click="mobileMenuOpen = false" class="nav-link">
              <Users class="w-5 h-5 inline-block mr-2" /> Users
            </router-link>
            <router-link to="/karyawan" @click="mobileMenuOpen = false" class="nav-link">
              <Briefcase class="w-5 h-5 inline-block mr-2" /> Karyawan
            </router-link>
            <router-link to="/kategori-menu" @click="mobileMenuOpen = false" class="nav-link">
              <Folder class="w-5 h-5 inline-block mr-2" /> Kategori Menu
            </router-link>
            <router-link to="/menu" @click="mobileMenuOpen = false" class="nav-link">
              <ShoppingBag class="w-5 h-5 inline-block mr-2" /> Menu
            </router-link>
          </template>
          
          <div class="mt-4 mb-2 px-4 text-xs font-semibold text-gray-500 uppercase">Operations</div>
          <router-link to="/meja" @click="mobileMenuOpen = false" class="nav-link">
            <Table class="w-5 h-5 inline-block mr-2" /> Meja
          </router-link>
          <router-link to="/pesanan" @click="mobileMenuOpen = false" class="nav-link">
            <FileText class="w-5 h-5 inline-block mr-2" /> Pesanan
          </router-link>
          
          <template v-if="canAccess(['admin', 'manager', 'kasir'])">
            <router-link to="/transaksi" @click="mobileMenuOpen = false" class="nav-link">
              <Banknote class="w-5 h-5 inline-block mr-2" /> Transaksi
            </router-link>
            <router-link to="/pembayaran" @click="mobileMenuOpen = false" class="nav-link">
              <CreditCard class="w-5 h-5 inline-block mr-2" /> Pembayaran
            </router-link>
          </template>
          
          <router-link to="/stok-harian" @click="mobileMenuOpen = false" class="nav-link">
            <Package class="w-5 h-5 inline-block mr-2" /> Stok Harian
          </router-link>
        </nav>
      </aside>

      <!-- Main Content -->
      <main class="flex-1 p-4 sm:p-6 lg:p-8">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { BarChart3, Users, Briefcase, Folder, ShoppingBag, Table, FileText, Banknote, Package, CreditCard } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const mobileMenuOpen = ref(false)

function canAccess(roles) {
  return roles.includes(authStore.user?.role)
}
</script>

<style scoped>
.nav-link {
  @apply block px-4 py-3 mt-1 text-sm font-medium text-gray-700 rounded-lg hover:bg-red-50 hover:text-red-700 transition-all duration-200;
}

.nav-link-active {
  @apply bg-red-100 text-red-700 border-l-4 border-red-600;
}
</style>
