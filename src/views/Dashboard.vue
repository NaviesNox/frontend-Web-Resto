<template>
  <div>
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4 sm:mb-6">
      <div>
        <h1 class="text-2xl sm:text-3xl font-bold text-gray-900">Dashboard</h1>
        <p class="text-sm text-gray-500 mt-0.5">{{ todayLabel }}</p>
      </div>
      <div class="flex items-center gap-2 bg-red-50 border border-red-100 rounded-xl px-4 py-2 self-start sm:self-auto">
        <div class="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center flex-shrink-0">
          <span class="text-white text-sm font-bold">{{ authStore.user?.username?.charAt(0).toUpperCase() }}</span>
        </div>
        <div>
          <p class="text-sm font-semibold text-gray-800">{{ authStore.user?.username }}</p>
          <span class="text-xs font-bold text-red-600 uppercase">{{ authStore.user?.role }}</span>
        </div>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
      <div class="card bg-gradient-to-br from-red-500 to-red-600 text-white">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-xs opacity-80 font-medium uppercase tracking-wide">Total Pendapatan</p>
            <p class="text-xl sm:text-2xl font-bold mt-1">Rp {{ stats.totalPendapatan.toLocaleString('id-ID') }}</p>
            <p class="text-xs opacity-70 mt-0.5">{{ stats.totalCash + stats.totalQris }} pembayaran</p>
          </div>
          <CreditCard class="w-10 h-10 sm:w-12 sm:h-12 opacity-60 flex-shrink-0" />
        </div>
      </div>

      <div class="card bg-gradient-to-br from-green-500 to-green-600 text-white">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-xs opacity-80 font-medium uppercase tracking-wide">Total Pesanan</p>
            <p class="text-xl sm:text-2xl font-bold mt-1">{{ stats.totalPesanan }}</p>
            <p class="text-xs opacity-70 mt-0.5">{{ stats.totalTransaksi }} transaksi</p>
          </div>
          <FileText class="w-10 h-10 sm:w-12 sm:h-12 opacity-60 flex-shrink-0" />
        </div>
      </div>

      <div class="card bg-gradient-to-br from-yellow-500 to-yellow-600 text-white">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-xs opacity-80 font-medium uppercase tracking-wide">Total Menu Aktif</p>
            <p class="text-xl sm:text-2xl font-bold mt-1">{{ stats.totalMenu }}</p>
            <p class="text-xs opacity-70 mt-0.5">{{ stats.totalKategori }} kategori</p>
          </div>
          <ShoppingBag class="w-10 h-10 sm:w-12 sm:h-12 opacity-60 flex-shrink-0" />
        </div>
      </div>

      <div class="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-xs opacity-80 font-medium uppercase tracking-wide">Meja & Karyawan</p>
            <p class="text-xl sm:text-2xl font-bold mt-1">{{ stats.totalMeja }} Meja</p>
            <p class="text-xs opacity-70 mt-0.5">{{ stats.totalKaryawan }} karyawan</p>
          </div>
          <Table class="w-10 h-10 sm:w-12 sm:h-12 opacity-60 flex-shrink-0" />
        </div>
      </div>
    </div>

    <!-- Metode Pembayaran Summary -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
      <div class="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4">
        <div class="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
          <Banknote class="w-5 h-5 text-gray-500" />
        </div>
        <div>
          <p class="text-xs text-gray-500 uppercase tracking-wide">Total Semua Pendapatan</p>
          <p class="text-lg font-bold text-gray-900">Rp {{ stats.totalPendapatan.toLocaleString('id-ID') }}</p>
        </div>
      </div>
      <div class="bg-white rounded-xl border border-green-200 p-4 flex items-center gap-4">
        <div class="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
          <Banknote class="w-5 h-5 text-green-600" />
        </div>
        <div>
          <p class="text-xs text-gray-500 uppercase tracking-wide">Cash</p>
          <p class="text-lg font-bold text-green-700">{{ stats.totalCash }}× transaksi</p>
        </div>
      </div>
      <div class="bg-white rounded-xl border border-purple-200 p-4 flex items-center gap-4">
        <div class="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
          <QrCode class="w-5 h-5 text-purple-600" />
        </div>
        <div>
          <p class="text-xs text-gray-500 uppercase tracking-wide">QRIS</p>
          <p class="text-lg font-bold text-purple-700">{{ stats.totalQris }}× transaksi</p>
        </div>
      </div>
    </div>

    <!-- Tables Row -->
    <div class="grid grid-cols-1 xl:grid-cols-2 gap-4">
      <!-- Pesanan Terbaru -->
      <div class="card">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-base font-bold text-gray-900 flex items-center gap-2">
            <FileText class="w-4 h-4 text-green-600" /> Pesanan Terbaru
          </h2>
          <router-link to="/pesanan" class="text-xs text-red-600 hover:text-red-800 font-medium">Lihat Semua →</router-link>
        </div>

        <div v-if="loading" class="py-6 text-center">
          <div class="inline-block w-6 h-6 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
        <div v-else-if="recentPesanan.length === 0" class="py-6 text-center text-gray-400 text-sm">Belum ada pesanan hari ini</div>
        <div v-else class="space-y-2">
          <div v-for="p in recentPesanan" :key="p.id"
               class="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-gray-50 transition-colors">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                <span class="text-green-700 text-xs font-bold">{{ p.meja?.nomor_meja || '?' }}</span>
              </div>
              <div class="min-w-0">
                <p class="text-sm font-semibold text-gray-900 truncate">
                  {{ p.nama_pelanggan || 'Tamu' }}
                </p>
                <p class="text-xs text-gray-500">
                  {{ p.karyawan?.nama || '-' }} · {{ formatTime(p.created_at) }}
                </p>
              </div>
            </div>
            <div class="text-right flex-shrink-0 ml-2">
              <p class="text-sm font-bold text-gray-900">{{ p.detail_pesanan?.length || 0 }} item</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Pembayaran Terbaru -->
      <div class="card">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-base font-bold text-gray-900 flex items-center gap-2">
            <CreditCard class="w-4 h-4 text-red-600" /> Pembayaran Terbaru
          </h2>
          <router-link to="/pembayaran" class="text-xs text-red-600 hover:text-red-800 font-medium">Lihat Semua →</router-link>
        </div>

        <div v-if="loading" class="py-6 text-center">
          <div class="inline-block w-6 h-6 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
        <div v-else-if="recentPembayaran.length === 0" class="py-6 text-center text-gray-400 text-sm">Belum ada pembayaran hari ini</div>
        <div v-else class="space-y-2">
          <div v-for="p in recentPembayaran" :key="p.id"
               class="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-gray-50 transition-colors">
            <div class="flex items-center gap-3 min-w-0">
              <div :class="p.metode_pembayaran === 'qris' ? 'bg-purple-100' : 'bg-green-100'"
                   class="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0">
                <component :is="p.metode_pembayaran === 'qris' ? QrCode : Banknote"
                  :class="p.metode_pembayaran === 'qris' ? 'text-purple-600' : 'text-green-600'"
                  class="w-4 h-4" />
              </div>
              <div class="min-w-0">
                <p class="text-sm font-semibold text-gray-900 truncate">
                  {{ p.transaksi?.pesanan?.nama_pelanggan || 'Tamu' }}
                </p>
                <p class="text-xs text-gray-500">
                  Meja {{ p.transaksi?.pesanan?.meja?.nomor_meja || '-' }} · {{ formatTime(p.created_at) }}
                </p>
              </div>
            </div>
            <div class="text-right flex-shrink-0 ml-2">
              <p class="text-sm font-bold text-green-600">Rp {{ Number(p.jumlah_bayar).toLocaleString('id-ID') }}</p>
              <span :class="p.metode_pembayaran === 'qris' ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'"
                    class="text-xs px-2 py-0.5 rounded-full font-semibold uppercase">
                {{ p.metode_pembayaran }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { Table, FileText, Banknote, ShoppingBag, CreditCard, QrCode } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import api from '@/services/api'

const authStore = useAuthStore()
const loading = ref(false)

const stats = ref({
  totalPesanan: 0,
  totalTransaksi: 0,
  totalMenu: 0,
  totalKategori: 0,
  totalMeja: 0,
  totalKaryawan: 0,
  totalPendapatan: 0,
  totalCash: 0,
  totalQris: 0,
})

const recentPesanan = ref([])
const recentPembayaran = ref([])

const todayLabel = computed(() => {
  return new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
})

onMounted(() => fetchDashboardStats())

async function fetchDashboardStats() {
  loading.value = true
  try {
    const [mejaRes, menuRes, kategoriRes, karyawanRes, pesananRes, transaksiRes, pembayaranRes] = await Promise.all([
      api.get('/meja/'),
      api.get('/menu/'),
      api.get('/kategori-menu/'),
      api.get('/karyawan/'),
      api.get('/pesanan/'),
      api.get('/transaksi/'),
      api.get('/pembayaran/'),
    ])

    // Static counts
    stats.value.totalMeja = mejaRes.data.length
    stats.value.totalMenu = menuRes.data.length
    stats.value.totalKategori = kategoriRes.data.length
    stats.value.totalKaryawan = karyawanRes.data.length

    // All-time counts
    stats.value.totalPesanan = pesananRes.data.length
    stats.value.totalTransaksi = transaksiRes.data.length

    // All-time pembayaran
    stats.value.totalPendapatan = pembayaranRes.data.reduce((s, p) => s + (p.jumlah_bayar || 0), 0)
    stats.value.totalCash = pembayaranRes.data.filter(p => p.metode_pembayaran === 'cash').length
    stats.value.totalQris = pembayaranRes.data.filter(p => p.metode_pembayaran === 'qris').length

    // Recent 5
    recentPesanan.value = [...pesananRes.data]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 5)

    recentPembayaran.value = [...pembayaranRes.data]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 5)
  } catch (error) {
    console.error('Gagal memuat statistik dashboard:', error)
  } finally {
    loading.value = false
  }
}

function formatTime(dateStr) {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}
</script>
