<template>
  <div>
    <div class="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-4 sm:mb-6">
      <h1 class="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center">
        <FileText class="w-8 h-8 sm:w-10 sm:h-10 mr-2 sm:mr-3 text-red-600" /> Pesanan
      </h1>
      <button @click="openCreateModal" class="btn btn-primary w-full sm:w-auto">+ Tambah Pesanan</button>
    </div>
    
    <div class="card">
      <div v-if="loading" class="text-center py-8">
        <div class="inline-block w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
        <p class="mt-2 text-gray-600">Loading...</p>
      </div>
      
      <div v-else-if="pesananList.length === 0" class="border-l-4 border-red-600">
        <div class="flex items-center justify-center py-12">
          <div class="text-center">
            <FileText class="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-4 text-gray-300" />
            <p class="text-gray-600 text-sm sm:text-base">Belum ada pesanan</p>
            <button @click="openCreateModal" class="btn btn-primary mt-4">
              + Tambah Pesanan Pertama
            </button>
          </div>
        </div>
      </div>
      
      <div v-else>
        <!-- Mobile View: Cards -->
        <div class="block lg:hidden space-y-4">
          <div v-for="pesanan in pesananList" :key="pesanan.id" 
               class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            <div class="flex justify-between items-start mb-3">
              <div class="flex-1">
                <h3 class="text-lg font-bold text-gray-900">Pesanan #{{ pesanan.id }}</h3>
                <p v-if="pesanan.nama_pelanggan" class="text-sm font-semibold text-red-600 mt-1">a.n. {{ pesanan.nama_pelanggan }}</p>
                <p class="text-sm text-gray-600 mt-1">Meja: {{ pesanan.meja?.nomor_meja ? `Meja ${pesanan.meja.nomor_meja}` : '-' }}</p>
                <p class="text-sm text-gray-600">Pelayan: {{ pesanan.karyawan?.nama || '-' }}</p>
                <p class="text-sm text-gray-600">Item: {{ pesanan.detail_pesanan?.length || 0 }} menu</p>
              </div>
              <span :class="statusClass(pesanan.status)" class="px-2 py-1 text-xs font-semibold rounded-full">
                {{ pesanan.status }}
              </span>
            </div>
            <div class="flex gap-2">
              <button @click="openDetailModal(pesanan)" class="btn btn-secondary text-sm flex-1">Detail</button>
              <button @click="handleDelete(pesanan.id)" class="text-red-600 hover:text-red-900 font-medium text-sm px-3">Hapus</button>
            </div>
          </div>
        </div>

        <!-- Desktop View: Table -->
        <div class="hidden lg:block overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-red-50">
              <tr>
                <th class="px-3 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">ID</th>
                <th class="px-3 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Pelanggan</th>
                <th class="px-3 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Meja</th>
                <th class="px-3 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Pelayan</th>
                <th class="px-3 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Items</th>
                <th class="px-3 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Status</th>
                <th class="px-3 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Tanggal</th>
                <th class="px-3 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="pesanan in pesananList" :key="pesanan.id" class="hover:bg-gray-50">
                <td class="px-3 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#{{ pesanan.id }}</td>
                <td class="px-3 py-4 whitespace-nowrap">
                  <span v-if="pesanan.nama_pelanggan" class="text-sm font-semibold text-gray-900">{{ pesanan.nama_pelanggan }}</span>
                  <span v-else class="text-sm text-gray-400 italic">-</span>
                </td>
                <td class="px-3 py-4 whitespace-nowrap text-sm text-gray-700">{{ pesanan.meja?.nomor_meja ? `Meja ${pesanan.meja.nomor_meja}` : '-' }}</td>
                <td class="px-3 py-4 whitespace-nowrap text-sm text-gray-700">{{ pesanan.karyawan?.nama || '-' }}</td>
                <td class="px-3 py-4 whitespace-nowrap text-sm text-gray-700">{{ pesanan.detail_pesanan?.length || 0 }} item</td>
                <td class="px-3 py-4 whitespace-nowrap">
                  <span :class="statusClass(pesanan.status)" class="px-2 py-1 text-xs font-semibold rounded-full">
                    {{ pesanan.status }}
                  </span>
                </td>
                <td class="px-3 py-4 whitespace-nowrap text-sm text-gray-700">{{ formatDate(pesanan.created_at) }}</td>
                <td class="px-3 py-4 whitespace-nowrap text-sm space-x-2">
                  <button @click="openDetailModal(pesanan)" class="text-blue-600 hover:text-blue-900 font-medium">Detail</button>
                  <button @click="handleDelete(pesanan.id)" class="text-red-600 hover:text-red-900 font-medium">Hapus</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Create Modal -->
    <div v-if="showModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" @click.self="closeModal">
      <div class="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div class="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-xl">
          <h2 class="text-xl sm:text-2xl font-bold text-gray-900">Tambah Pesanan Baru</h2>
        </div>
        
        <form @submit.prevent="handleSubmit" class="p-6 space-y-4">
          <!-- Nama Pelanggan -->
          <div>
            <label class="label">Nama Pelanggan <span class="text-gray-400 font-normal text-xs">(opsional)</span></label>
            <input
              v-model="form.nama_pelanggan"
              type="text"
              class="input"
              placeholder="Contoh: Budi Santoso"
            />
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="label">Meja</label>
              <select v-model="form.meja_id" required class="input">
                <option value="">-- Pilih Meja --</option>
                <option v-for="meja in mejaList" :key="meja.id" :value="meja.id">
                  Meja {{ meja.nomor_meja }} ({{ meja.kapasitas }} orang)
                </option>
              </select>
            </div>
            
            <div>
              <label class="label">Pelayan</label>
              <select v-model="form.karyawan_id" required class="input">
                <option value="">-- Pilih Pelayan --</option>
                <option v-for="karyawan in karyawanList" :key="karyawan.id" :value="karyawan.id">
                  {{ karyawan.nama }}
                </option>
              </select>
            </div>
          </div>

          <div class="border-t pt-4">
            <div class="flex justify-between items-center mb-3">
              <h3 class="font-bold text-gray-900">Item Pesanan</h3>
              <button type="button" @click="addItem" class="text-red-600 hover:text-red-900 text-sm font-medium">
                + Tambah Item
              </button>
            </div>
            
            <div v-if="form.items.length === 0" class="text-center py-8 bg-gray-50 rounded-lg">
              <p class="text-gray-500">Belum ada item. Klik "Tambah Item" untuk menambah menu.</p>
            </div>

            <div v-else class="space-y-3">
              <div v-for="(item, index) in form.items" :key="index" 
                   class="border border-gray-200 rounded-lg p-3 bg-gray-50">
                <div class="flex justify-between items-start mb-2">
                  <span class="font-medium text-gray-900">Item {{ index + 1 }}</span>
                  <button type="button" @click="removeItem(index)" class="text-red-600 hover:text-red-900 text-sm">
                    Hapus
                  </button>
                </div>
                
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label class="label text-xs">Menu</label>
                    <select v-model="item.menu_id" @change="updateItemPrice(index)" required class="input text-sm">
                      <option value="">-- Pilih Menu --</option>
                      <option v-for="menu in menuList" :key="menu.id" :value="menu.id">
                        {{ menu.nama }} - Rp {{ Number(menu.harga).toLocaleString('id-ID') }}
                      </option>
                    </select>
                  </div>
                  
                  <div>
                    <label class="label text-xs">Jumlah</label>
                    <input v-model.number="item.jumlah" @input="updateItemSubtotal(index)" 
                           type="number" min="1" required class="input text-sm" />
                  </div>
                </div>
                
                <div class="mt-2">
                  <label class="label text-xs">Catatan (Opsional)</label>
                  <input v-model="item.catatan" type="text" class="input text-sm" 
                         placeholder="Contoh: Pedas, Tanpa es" />
                </div>
                
                <div class="mt-2 text-right">
                  <span class="text-sm font-semibold text-gray-900">
                    Subtotal: Rp {{ Number(item.subtotal || 0).toLocaleString('id-ID') }}
                  </span>
                </div>
              </div>
            </div>

            <div class="mt-4 bg-red-50 rounded-lg p-4">
              <div class="flex justify-between items-center">
                <span class="font-bold text-gray-900">Total Pesanan:</span>
                <span class="text-xl font-bold text-red-600">
                  Rp {{ Number(totalPesanan).toLocaleString('id-ID') }}
                </span>
              </div>
            </div>
          </div>
          
          <div class="flex flex-col sm:flex-row gap-3 pt-4">
            <button type="submit" :disabled="form.items.length === 0" class="btn btn-primary flex-1">
              Simpan Pesanan
            </button>
            <button type="button" @click="closeModal" class="btn btn-secondary flex-1">Batal</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Detail Modal -->
    <div v-if="showDetailModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" @click.self="closeDetailModal">
      <div class="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div class="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-xl">
          <h2 class="text-xl sm:text-2xl font-bold text-gray-900">Detail Pesanan #{{ selectedPesanan?.id }}</h2>
        </div>
        
        <div class="p-6 space-y-4">
          <!-- Nama Pelanggan highlight -->
          <div v-if="selectedPesanan?.nama_pelanggan" class="bg-red-50 border border-red-100 rounded-xl px-4 py-3 flex items-center gap-3">
            <div class="w-9 h-9 rounded-full bg-red-600 flex items-center justify-center flex-shrink-0">
              <span class="text-white text-sm font-bold">{{ selectedPesanan.nama_pelanggan.charAt(0).toUpperCase() }}</span>
            </div>
            <div>
              <p class="text-xs text-red-500 font-semibold uppercase tracking-wide">Atas Nama</p>
              <p class="font-bold text-gray-900">{{ selectedPesanan.nama_pelanggan }}</p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-sm text-gray-600">Meja</p>
              <p class="font-semibold text-gray-900">{{ selectedPesanan?.meja?.nomor_meja ? `Meja ${selectedPesanan.meja.nomor_meja}` : '-' }}</p>
            </div>
            <div>
              <p class="text-sm text-gray-600">Pelayan</p>
              <p class="font-semibold text-gray-900">{{ selectedPesanan?.karyawan?.nama || '-' }}</p>
            </div>
            <div>
              <p class="text-sm text-gray-600">Status</p>
              <select v-model="selectedPesanan.status" @change="updateStatus" class="input text-sm mt-1">
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <p class="text-sm text-gray-600">Tanggal</p>
              <p class="font-semibold text-gray-900">{{ formatDate(selectedPesanan?.created_at) }}</p>
            </div>
          </div>

          <div class="border-t pt-4">
            <h3 class="font-bold text-gray-900 mb-3">Item Pesanan</h3>
            <div class="space-y-2">
              <div v-for="item in selectedPesanan?.detail_pesanan" :key="item.id" 
                   class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div class="flex-1">
                  <p class="font-semibold text-gray-900">{{ item.menu?.nama || '-' }}</p>
                  <p class="text-sm text-gray-600">{{ item.jumlah }} x Rp {{ Number(item.harga_satuan).toLocaleString('id-ID') }}</p>
                  <p v-if="item.catatan" class="text-xs text-gray-500 italic">{{ item.catatan }}</p>
                </div>
                <div class="text-right">
                  <p class="font-semibold text-gray-900">Rp {{ Number(item.subtotal).toLocaleString('id-ID') }}</p>
                </div>
              </div>
            </div>

            <div class="mt-4 bg-red-50 rounded-lg p-4">
              <div class="flex justify-between items-center">
                <span class="font-bold text-gray-900">Total:</span>
                <span class="text-xl font-bold text-red-600">
                  Rp {{ Number(calculateTotal(selectedPesanan?.detail_pesanan)).toLocaleString('id-ID') }}
                </span>
              </div>
            </div>
          </div>
          
          <div class="flex gap-3 pt-4">
            <button type="button" @click="closeDetailModal" class="btn btn-secondary flex-1">Tutup</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { FileText } from 'lucide-vue-next'
import api from '@/services/api'
import { useToast } from 'vue-toastification'

const toast = useToast()
const loading = ref(false)
const showModal = ref(false)
const showDetailModal = ref(false)
const pesananList = ref([])
const mejaList = ref([])
const karyawanList = ref([])
const menuList = ref([])
const selectedPesanan = ref(null)

const form = ref({
  meja_id: '',
  karyawan_id: '',
  items: []
})

const totalPesanan = computed(() => {
  return form.value.items.reduce((total, item) => total + (item.subtotal || 0), 0)
})

onMounted(() => {
  fetchPesanan()
  fetchMeja()
  fetchKaryawan()
  fetchMenu()
})

async function fetchPesanan() {
  loading.value = true
  try {
    const response = await api.get('/pesanan/')
    pesananList.value = response.data
  } catch (error) {
    toast.error('Gagal memuat data pesanan')
  } finally {
    loading.value = false
  }
}

async function fetchMeja() {
  try {
    const response = await api.get('/meja/')
    mejaList.value = response.data.filter(m => m.status === 'tersedia')
  } catch (error) {
    console.error('Gagal memuat data meja')
  }
}

async function fetchKaryawan() {
  try {
    const response = await api.get('/karyawan/')
    karyawanList.value = response.data
  } catch (error) {
    console.error('Gagal memuat data karyawan')
  }
}

async function fetchMenu() {
  try {
    const response = await api.get('/menu/')
    menuList.value = response.data.filter(m => m.is_available)
  } catch (error) {
    console.error('Gagal memuat data menu')
  }
}

function openCreateModal() {
  form.value = {
    nama_pelanggan: '',
    meja_id: '',
    karyawan_id: '',
    items: []
  }
  showModal.value = true
}

function closeModal() {
  showModal.value = false
}

function addItem() {
  form.value.items.push({
    menu_id: '',
    jumlah: 1,
    harga_satuan: 0,
    subtotal: 0,
    catatan: ''
  })
}

function removeItem(index) {
  form.value.items.splice(index, 1)
}

function updateItemPrice(index) {
  const item = form.value.items[index]
  const menu = menuList.value.find(m => m.id === item.menu_id)
  if (menu) {
    item.harga_satuan = menu.harga
    updateItemSubtotal(index)
  }
}

function updateItemSubtotal(index) {
  const item = form.value.items[index]
  item.subtotal = item.harga_satuan * item.jumlah
}

async function handleSubmit() {
  if (form.value.items.length === 0) {
    toast.warning('Tambahkan minimal 1 item pesanan')
    return
  }

  try {
    await api.post('/pesanan/', form.value)
    toast.success('Pesanan berhasil ditambahkan')
    closeModal()
    fetchPesanan()
  } catch (error) {
    toast.error('Gagal menambahkan pesanan')
  }
}

function openDetailModal(pesanan) {
  selectedPesanan.value = { ...pesanan }
  showDetailModal.value = true
}

function closeDetailModal() {
  showDetailModal.value = false
  selectedPesanan.value = null
}

async function updateStatus() {
  try {
    await api.put(`/pesanan/${selectedPesanan.value.id}`, {
      status: selectedPesanan.value.status
    })
    toast.success('Status pesanan berhasil diupdate')
    fetchPesanan()
  } catch (error) {
    toast.error('Gagal update status pesanan')
  }
}

async function handleDelete(id) {
  if (confirm('Yakin ingin menghapus pesanan ini?')) {
    try {
      await api.delete(`/pesanan/${id}`)
      toast.success('Pesanan berhasil dihapus')
      fetchPesanan()
    } catch (error) {
      toast.error('Gagal menghapus pesanan')
    }
  }
}

function statusClass(status) {
  const classes = {
    pending: 'bg-yellow-100 text-yellow-800',
    processing: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800'
  }
  return classes[status] || 'bg-gray-100 text-gray-800'
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function calculateTotal(items) {
  if (!items) return 0
  return items.reduce((total, item) => total + item.subtotal, 0)
}
</script>
