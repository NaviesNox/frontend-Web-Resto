<template>
  <div>
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-4 sm:mb-6">
      <h1 class="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center">
        <Banknote class="w-8 h-8 sm:w-10 sm:h-10 mr-2 sm:mr-3 text-red-600" /> Transaksi
      </h1>
      <button @click="openCreateModal" class="btn btn-primary w-full sm:w-auto">+ Buat Transaksi</button>
    </div>

    <!-- Summary Cards -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
      <div class="bg-white rounded-xl border border-gray-200 p-4">
        <p class="text-xs text-gray-500 uppercase tracking-wide">Total Transaksi</p>
        <p class="text-2xl font-bold text-gray-900 mt-1">{{ transaksiList.length }}</p>
      </div>
      <div class="bg-white rounded-xl border border-gray-200 p-4">
        <p class="text-xs text-gray-500 uppercase tracking-wide">Total Pendapatan</p>
        <p class="text-lg font-bold text-green-600 mt-1">Rp {{ totalPendapatan.toLocaleString('id-ID') }}</p>
      </div>
      <div class="bg-white rounded-xl border border-gray-200 p-4">
        <p class="text-xs text-gray-500 uppercase tracking-wide">Total Pajak</p>
        <p class="text-lg font-bold text-orange-500 mt-1">Rp {{ totalPajak.toLocaleString('id-ID') }}</p>
      </div>
      <div class="bg-white rounded-xl border border-gray-200 p-4">
        <p class="text-xs text-gray-500 uppercase tracking-wide">Total Diskon</p>
        <p class="text-lg font-bold text-blue-500 mt-1">Rp {{ totalDiskon.toLocaleString('id-ID') }}</p>
      </div>
    </div>

    <!-- Search -->
    <div class="card mb-4">
      <div class="relative">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          v-model="search"
          type="text"
          placeholder="Cari berdasarkan ID, meja, atau nama karyawan..."
          class="input pl-9"
        />
      </div>
    </div>

    <!-- Main Table Card -->
    <div class="card">
      <div v-if="loading" class="text-center py-8">
        <div class="inline-block w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
        <p class="mt-2 text-gray-600">Loading...</p>
      </div>
      
      <div v-else-if="filtered.length === 0" class="border-l-4 border-red-600">
        <div class="flex items-center justify-center py-12">
          <div class="text-center">
            <Banknote class="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-4 text-gray-300" />
            <p class="text-gray-600 text-sm sm:text-base">
              {{ search ? 'Tidak ada transaksi yang cocok' : 'Belum ada transaksi' }}
            </p>
            <button v-if="!search" @click="openCreateModal" class="btn btn-primary mt-4">
              + Buat Transaksi Pertama
            </button>
          </div>
        </div>
      </div>
      
      <div v-else>
        <!-- Mobile View: Cards -->
        <div class="block lg:hidden space-y-4">
          <div v-for="transaksi in filtered" :key="transaksi.id" 
               class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            <div class="flex justify-between items-start mb-2">
              <div>
                <span class="text-base font-bold text-gray-900">Transaksi #{{ transaksi.id }}</span>
                <p class="text-xs text-gray-500 mt-0.5">{{ formatDate(transaksi.created_at) }}</p>
              </div>
              <span class="text-lg font-bold text-green-600">
                Rp {{ Number(transaksi.total_bayar).toLocaleString('id-ID') }}
              </span>
            </div>

            <!-- Handler info -->
            <div class="flex items-center gap-2 mt-2 mb-3">
              <div class="w-7 h-7 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                <User class="w-4 h-4 text-red-600" />
              </div>
              <div>
                <p class="text-sm font-semibold text-gray-800">{{ transaksi.pesanan?.karyawan?.nama || '-' }}</p>
                <p class="text-xs text-gray-500">Meja {{ transaksi.pesanan?.meja?.nomor_meja || '-' }} · Pesanan #{{ transaksi.pesanan_id }}</p>
              </div>
            </div>

            <div class="grid grid-cols-3 gap-2 text-xs text-gray-600 bg-gray-50 rounded-lg p-2 mb-3">
              <div class="text-center">
                <p class="text-gray-400">Subtotal</p>
                <p class="font-semibold text-gray-700">Rp {{ Number(transaksi.total_harga).toLocaleString('id-ID') }}</p>
              </div>
              <div class="text-center">
                <p class="text-gray-400">Pajak</p>
                <p class="font-semibold text-orange-500">+Rp {{ Number(transaksi.pajak).toLocaleString('id-ID') }}</p>
              </div>
              <div class="text-center">
                <p class="text-gray-400">Diskon</p>
                <p class="font-semibold text-blue-500">-Rp {{ Number(transaksi.diskon).toLocaleString('id-ID') }}</p>
              </div>
            </div>

            <div class="flex gap-2">
              <button @click="openDetailModal(transaksi)" class="btn btn-secondary text-sm flex-1">Detail</button>
              <button @click="handleDelete(transaksi.id)" class="text-red-600 hover:text-red-900 font-medium text-sm px-3 border border-red-200 rounded-lg hover:bg-red-50 transition-colors">Hapus</button>
            </div>
          </div>
        </div>

        <!-- Desktop View: Table -->
        <div class="hidden lg:block overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-red-50">
              <tr>
                <th class="px-4 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">ID</th>
                <th class="px-4 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Handler (Karyawan)</th>
                <th class="px-4 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Meja</th>
                <th class="px-4 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Subtotal</th>
                <th class="px-4 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Pajak</th>
                <th class="px-4 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Diskon</th>
                <th class="px-4 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Total Bayar</th>
                <th class="px-4 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Tanggal</th>
                <th class="px-4 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Aksi</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="transaksi in filtered" :key="transaksi.id" class="hover:bg-gray-50">
                <td class="px-4 py-4 whitespace-nowrap text-sm font-bold text-gray-900">#{{ transaksi.id }}</td>
                <td class="px-4 py-4 whitespace-nowrap">
                  <div class="flex items-center gap-2">
                    <div class="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                      <User class="w-4 h-4 text-red-600" />
                    </div>
                    <div>
                      <p class="text-sm font-semibold text-gray-900">{{ transaksi.pesanan?.karyawan?.nama || '-' }}</p>
                      <p class="text-xs text-gray-500">Pesanan #{{ transaksi.pesanan_id }}</p>
                    </div>
                  </div>
                </td>
                <td class="px-4 py-4 whitespace-nowrap">
                  <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
                    Meja {{ transaksi.pesanan?.meja?.nomor_meja || '-' }}
                  </span>
                </td>
                <td class="px-4 py-4 whitespace-nowrap text-sm text-gray-700">
                  Rp {{ Number(transaksi.total_harga).toLocaleString('id-ID') }}
                </td>
                <td class="px-4 py-4 whitespace-nowrap text-sm text-orange-500 font-medium">
                  +Rp {{ Number(transaksi.pajak).toLocaleString('id-ID') }}
                </td>
                <td class="px-4 py-4 whitespace-nowrap text-sm text-blue-500 font-medium">
                  -Rp {{ Number(transaksi.diskon).toLocaleString('id-ID') }}
                </td>
                <td class="px-4 py-4 whitespace-nowrap">
                  <span class="text-sm font-bold text-green-600">
                    Rp {{ Number(transaksi.total_bayar).toLocaleString('id-ID') }}
                  </span>
                </td>
                <td class="px-4 py-4 whitespace-nowrap text-sm text-gray-600">{{ formatDate(transaksi.created_at) }}</td>
                <td class="px-4 py-4 whitespace-nowrap text-sm space-x-2">
                  <button @click="openDetailModal(transaksi)" class="text-blue-600 hover:text-blue-900 font-medium">Detail</button>
                  <button @click="handleDelete(transaksi.id)" class="text-red-600 hover:text-red-900 font-medium">Hapus</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Create Modal -->
    <div v-if="showModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" @click.self="closeModal">
      <div class="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div class="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-xl flex justify-between items-center">
          <h2 class="text-xl font-bold text-gray-900">Buat Transaksi Baru</h2>
          <button @click="closeModal" class="text-gray-400 hover:text-gray-600">
            <X class="w-5 h-5" />
          </button>
        </div>
        
        <form @submit.prevent="handleSubmit" class="p-6 space-y-4">
          <div>
            <label class="label">Pilih Pesanan <span class="text-red-500">*</span></label>
            <select v-model="form.pesanan_id" @change="loadPesananDetail" required class="input">
              <option value="">-- Pilih Pesanan --</option>
              <option v-for="pesanan in availablePesanan" :key="pesanan.id" :value="pesanan.id">
                Pesanan #{{ pesanan.id }} | Meja {{ pesanan.meja?.nomor_meja }} | {{ pesanan.karyawan?.nama }}
              </option>
            </select>
            <p v-if="availablePesanan.length === 0 && !loadingPesanan" class="text-xs text-orange-500 mt-1">
              Tidak ada pesanan yang siap diproses (status: completed).
            </p>
          </div>

          <!-- Detail Pesanan setelah dipilih -->
          <div v-if="selectedPesanan" class="border rounded-xl overflow-hidden">
            <div class="bg-gray-50 px-4 py-3 border-b flex items-center gap-2">
              <User class="w-4 h-4 text-red-500" />
              <div>
                <span class="text-sm font-bold text-gray-900">{{ selectedPesanan.karyawan?.nama }}</span>
                <span class="text-xs text-gray-500 ml-2">— Meja {{ selectedPesanan.meja?.nomor_meja }}</span>
              </div>
            </div>
            <div class="divide-y divide-gray-100">
              <div v-for="item in selectedPesanan.detail_pesanan" :key="item.id"
                   class="flex justify-between items-center px-4 py-2.5 text-sm">
                <div>
                  <span class="font-medium text-gray-900">{{ item.menu?.nama }}</span>
                  <span class="text-gray-400 ml-1">x{{ item.jumlah }}</span>
                  <p v-if="item.catatan" class="text-xs text-gray-400 italic">{{ item.catatan }}</p>
                </div>
                <span class="font-semibold text-gray-800">Rp {{ Number(item.subtotal).toLocaleString('id-ID') }}</span>
              </div>
            </div>
          </div>

          <!-- Kalkulasi -->
          <div class="border-t pt-4 space-y-3">
            <div class="flex justify-between items-center text-sm">
              <span class="text-gray-600">Subtotal</span>
              <span class="font-semibold text-gray-900">Rp {{ Number(form.total_harga || 0).toLocaleString('id-ID') }}</span>
            </div>

            <div>
              <label class="label">
                Pajak (Rp)
                <span class="text-xs text-gray-400 font-normal ml-1">(otomatis 10% dari subtotal)</span>
              </label>
              <input v-model.number="form.pajak" @input="calculateTotal" type="number" min="0" step="100" class="input" placeholder="0" />
            </div>

            <div>
              <label class="label">Diskon (Rp)</label>
              <input v-model.number="form.diskon" @input="calculateTotal" type="number" min="0" step="100" class="input" placeholder="0" />
            </div>

            <div class="bg-red-50 border border-red-100 rounded-xl p-4">
              <div class="flex justify-between items-center">
                <span class="font-bold text-gray-900">Total Bayar:</span>
                <span class="text-2xl font-bold text-red-600">
                  Rp {{ Number(form.total_bayar || 0).toLocaleString('id-ID') }}
                </span>
              </div>
            </div>
          </div>
          
          <div class="flex flex-col sm:flex-row gap-3 pt-2">
            <button type="submit" :disabled="!form.pesanan_id || submitting" class="btn btn-primary flex-1 disabled:opacity-50">
              <span v-if="submitting">Menyimpan...</span>
              <span v-else>Simpan Transaksi</span>
            </button>
            <button type="button" @click="closeModal" class="btn btn-secondary flex-1">Batal</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Detail Modal -->
    <div v-if="showDetailModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" @click.self="closeDetailModal">
      <div class="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div class="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-xl flex justify-between items-center">
          <h2 class="text-xl font-bold text-gray-900">Detail Transaksi #{{ detailTransaksi?.id }}</h2>
          <button @click="closeDetailModal" class="text-gray-400 hover:text-gray-600">
            <X class="w-5 h-5" />
          </button>
        </div>
        
        <div class="p-6 space-y-5">

          <!-- Handler Info Card -->
          <div class="bg-red-50 border border-red-100 rounded-xl p-4 flex items-center gap-4">
            <div class="w-12 h-12 rounded-full bg-red-600 flex items-center justify-center flex-shrink-0">
              <User class="w-6 h-6 text-white" />
            </div>
            <div class="flex-1">
              <p class="text-xs text-red-500 uppercase tracking-wide font-semibold">Handler Transaksi</p>
              <p class="text-lg font-bold text-gray-900">{{ detailTransaksi?.pesanan?.karyawan?.nama || '-' }}</p>
            </div>
            <div class="text-right">
              <p class="text-xs text-gray-500">Meja</p>
              <p class="text-xl font-bold text-red-600">{{ detailTransaksi?.pesanan?.meja?.nomor_meja || '-' }}</p>
            </div>
          </div>

          <!-- Info Grid -->
          <div class="grid grid-cols-2 gap-3">
            <div class="bg-gray-50 rounded-lg p-3">
              <p class="text-xs text-gray-500">No. Pesanan</p>
              <p class="font-bold text-gray-900 mt-0.5">#{{ detailTransaksi?.pesanan_id }}</p>
            </div>
            <div class="bg-gray-50 rounded-lg p-3">
              <p class="text-xs text-gray-500">No. Transaksi</p>
              <p class="font-bold text-gray-900 mt-0.5">#{{ detailTransaksi?.id }}</p>
            </div>
            <div class="bg-gray-50 rounded-lg p-3 col-span-2">
              <p class="text-xs text-gray-500">Tanggal & Waktu</p>
              <p class="font-bold text-gray-900 mt-0.5">{{ formatDate(detailTransaksi?.created_at) }}</p>
            </div>
          </div>

          <!-- Item Pesanan -->
          <div>
            <h3 class="font-bold text-gray-900 mb-3 flex items-center gap-2">
              <ShoppingCart class="w-4 h-4 text-red-500" /> Item Pesanan
            </h3>
            <div class="border rounded-xl overflow-hidden divide-y divide-gray-100">
              <div v-for="item in detailTransaksi?.pesanan?.detail_pesanan" :key="item.id"
                   class="flex justify-between items-center px-4 py-3">
                <div class="flex-1">
                  <p class="font-semibold text-gray-900">{{ item.menu?.nama || '-' }}</p>
                  <p class="text-sm text-gray-500">{{ item.jumlah }} × Rp {{ Number(item.harga_satuan).toLocaleString('id-ID') }}</p>
                  <p v-if="item.catatan" class="text-xs text-gray-400 italic mt-0.5">{{ item.catatan }}</p>
                </div>
                <p class="font-bold text-gray-900">Rp {{ Number(item.subtotal).toLocaleString('id-ID') }}</p>
              </div>
              <div v-if="!detailTransaksi?.pesanan?.detail_pesanan?.length" class="px-4 py-3 text-sm text-gray-400 text-center">
                Tidak ada item
              </div>
            </div>
          </div>

          <!-- Rincian Biaya -->
          <div class="border rounded-xl overflow-hidden">
            <div class="bg-gray-50 px-4 py-2.5 text-xs font-bold text-gray-600 uppercase tracking-wide">Rincian Biaya</div>
            <div class="divide-y divide-gray-100">
              <div class="flex justify-between px-4 py-3 text-sm">
                <span class="text-gray-600">Subtotal</span>
                <span class="font-semibold text-gray-900">Rp {{ Number(detailTransaksi?.total_harga || 0).toLocaleString('id-ID') }}</span>
              </div>
              <div class="flex justify-between px-4 py-3 text-sm">
                <span class="text-gray-600">Pajak</span>
                <span class="font-semibold text-orange-500">+Rp {{ Number(detailTransaksi?.pajak || 0).toLocaleString('id-ID') }}</span>
              </div>
              <div class="flex justify-between px-4 py-3 text-sm">
                <span class="text-gray-600">Diskon</span>
                <span class="font-semibold text-blue-500">-Rp {{ Number(detailTransaksi?.diskon || 0).toLocaleString('id-ID') }}</span>
              </div>
              <div class="flex justify-between px-4 py-4 bg-red-50">
                <span class="font-bold text-gray-900">Total Bayar</span>
                <span class="text-xl font-bold text-red-600">Rp {{ Number(detailTransaksi?.total_bayar || 0).toLocaleString('id-ID') }}</span>
              </div>
            </div>
          </div>
          
          <button type="button" @click="closeDetailModal" class="btn btn-secondary w-full">Tutup</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { Banknote, User, Search, X, ShoppingCart } from 'lucide-vue-next'
import api from '@/services/api'
import { useToast } from 'vue-toastification'

const toast = useToast()
const loading = ref(false)
const loadingPesanan = ref(false)
const submitting = ref(false)
const showModal = ref(false)
const showDetailModal = ref(false)
const transaksiList = ref([])
const availablePesanan = ref([])
const selectedPesanan = ref(null)
const detailTransaksi = ref(null)
const search = ref('')

const form = ref({
  pesanan_id: '',
  total_harga: 0,
  pajak: 0,
  diskon: 0,
  total_bayar: 0
})

// Computed: filtered list
const filtered = computed(() => {
  if (!search.value.trim()) return transaksiList.value
  const q = search.value.toLowerCase()
  return transaksiList.value.filter(t =>
    String(t.id).includes(q) ||
    String(t.pesanan_id).includes(q) ||
    (t.pesanan?.karyawan?.nama || '').toLowerCase().includes(q) ||
    (t.pesanan?.meja?.nomor_meja || '').toString().toLowerCase().includes(q)
  )
})

// Summary computed
const totalPendapatan = computed(() =>
  transaksiList.value.reduce((s, t) => s + (t.total_bayar || 0), 0)
)
const totalPajak = computed(() =>
  transaksiList.value.reduce((s, t) => s + (t.pajak || 0), 0)
)
const totalDiskon = computed(() =>
  transaksiList.value.reduce((s, t) => s + (t.diskon || 0), 0)
)

onMounted(() => {
  fetchTransaksi()
})

async function fetchTransaksi() {
  loading.value = true
  try {
    const response = await api.get('/transaksi/')
    transaksiList.value = response.data
  } catch (error) {
    toast.error('Gagal memuat data transaksi')
  } finally {
    loading.value = false
  }
}

async function fetchAvailablePesanan() {
  loadingPesanan.value = true
  try {
    const response = await api.get('/pesanan/')
    const allPesanan = response.data
    const pesananWithTransaksi = transaksiList.value.map(t => t.pesanan_id)
    availablePesanan.value = allPesanan.filter(p =>
      p.status === 'completed' && !pesananWithTransaksi.includes(p.id)
    )
  } catch (error) {
    console.error('Gagal memuat data pesanan')
  } finally {
    loadingPesanan.value = false
  }
}

async function loadPesananDetail() {
  if (!form.value.pesanan_id) {
    selectedPesanan.value = null
    form.value.total_harga = 0
    form.value.total_bayar = 0
    return
  }
  try {
    const response = await api.get(`/pesanan/${form.value.pesanan_id}`)
    selectedPesanan.value = response.data
    form.value.total_harga = selectedPesanan.value.detail_pesanan.reduce(
      (total, item) => total + Number(item.subtotal), 0
    )
    form.value.pajak = Math.round(form.value.total_harga * 0.1)
    calculateTotal()
  } catch (error) {
    toast.error('Gagal memuat detail pesanan')
  }
}

function calculateTotal() {
  const subtotal = Number(form.value.total_harga) || 0
  const pajak = Number(form.value.pajak) || 0
  const diskon = Number(form.value.diskon) || 0
  form.value.total_bayar = subtotal + pajak - diskon
}

function openCreateModal() {
  fetchAvailablePesanan()
  form.value = { pesanan_id: '', total_harga: 0, pajak: 0, diskon: 0, total_bayar: 0 }
  selectedPesanan.value = null
  showModal.value = true
}

function closeModal() {
  showModal.value = false
}

function openDetailModal(transaksi) {
  detailTransaksi.value = transaksi
  showDetailModal.value = true
}

function closeDetailModal() {
  showDetailModal.value = false
  detailTransaksi.value = null
}

async function handleSubmit() {
  submitting.value = true
  try {
    await api.post('/transaksi/', {
      pesanan_id: form.value.pesanan_id,
      total_harga: form.value.total_harga,
      pajak: form.value.pajak || 0,
      diskon: form.value.diskon || 0,
      total_bayar: form.value.total_bayar
    })
    toast.success('Transaksi berhasil dibuat')
    closeModal()
    await fetchTransaksi()
  } catch (error) {
    const msg = error.response?.data?.detail || 'Gagal membuat transaksi'
    toast.error(msg)
  } finally {
    submitting.value = false
  }
}

async function handleDelete(id) {
  if (confirm('Yakin ingin menghapus transaksi ini?')) {
    try {
      await api.delete(`/transaksi/${id}`)
      toast.success('Transaksi berhasil dihapus')
      fetchTransaksi()
    } catch (error) {
      toast.error('Gagal menghapus transaksi')
    }
  }
}

function formatDate(date) {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>
