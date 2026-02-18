<template>
  <div>
    <div class="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-4 sm:mb-6">
      <h1 class="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center">
        <ShoppingBag class="w-8 h-8 sm:w-10 sm:h-10 mr-2 sm:mr-3 text-red-600" /> Menu
      </h1>
      <button @click="openCreateModal" class="btn btn-primary w-full sm:w-auto">+ Tambah Menu</button>
    </div>
    
    <div class="card">
      <div v-if="loading" class="text-center py-8">
        <div class="inline-block w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
        <p class="mt-2 text-gray-600">Loading...</p>
      </div>
      
      <div v-else-if="menuList.length === 0" class="border-l-4 border-red-600">
        <div class="flex items-center justify-center py-12">
          <div class="text-center">
            <ShoppingBag class="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-4 text-gray-300" />
            <p class="text-gray-600 text-sm sm:text-base">Belum ada data menu</p>
            <button @click="openCreateModal" class="btn btn-primary mt-4">
              + Tambah Menu Pertama
            </button>
          </div>
        </div>
      </div>
      
      <div v-else>
        <!-- Mobile View: Cards -->
        <div class="block lg:hidden space-y-4">
          <div v-for="menu in menuList" :key="menu.id" 
               class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            <div class="flex justify-between items-start mb-3">
              <div class="flex-1">
                <h3 class="text-lg font-bold text-gray-900">{{ menu.nama }}</h3>
                <p class="text-sm text-gray-600 mt-1">{{ menu.kategori?.nama || '-' }}</p>
                <p class="text-lg font-semibold text-green-600 mt-2">
                  Rp {{ Number(menu.harga).toLocaleString('id-ID') }}
                </p>
              </div>
              <span :class="menu.is_available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'" 
                    class="px-2 py-1 text-xs font-semibold rounded-full">
                {{ menu.is_available ? 'Tersedia' : 'Habis' }}
              </span>
            </div>
            <p v-if="menu.deskripsi" class="text-sm text-gray-600 mb-3">{{ menu.deskripsi }}</p>
            <div class="flex gap-2">
              <button @click="openEditModal(menu)" class="btn btn-secondary text-sm flex-1">Edit</button>
              <button @click="handleDelete(menu.id)" class="text-red-600 hover:text-red-900 font-medium text-sm px-3">Hapus</button>
            </div>
          </div>
        </div>

        <!-- Desktop View: Table -->
        <div class="hidden lg:block overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-red-50">
              <tr>
                <th class="px-3 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Nama Menu</th>
                <th class="px-3 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Kategori</th>
                <th class="px-3 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Harga</th>
                <th class="px-3 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Status</th>
                <th class="px-3 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="menu in menuList" :key="menu.id" class="hover:bg-gray-50">
                <td class="px-3 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ menu.nama }}</td>
                <td class="px-3 py-4 whitespace-nowrap text-sm text-gray-700">
                  {{ menu.kategori?.nama || '-' }}
                </td>
                <td class="px-3 py-4 whitespace-nowrap text-sm font-semibold text-green-600">
                  Rp {{ Number(menu.harga).toLocaleString('id-ID') }}
                </td>
                <td class="px-3 py-4 whitespace-nowrap">
                  <span :class="menu.is_available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'" 
                        class="px-2 py-1 text-xs font-semibold rounded-full">
                    {{ menu.is_available ? 'Tersedia' : 'Habis' }}
                  </span>
                </td>
                <td class="px-3 py-4 whitespace-nowrap text-sm space-x-2">
                  <button @click="openEditModal(menu)" class="text-blue-600 hover:text-blue-900 font-medium">Edit</button>
                  <button @click="handleDelete(menu.id)" class="text-red-600 hover:text-red-900 font-medium">Hapus</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div v-if="showModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" @click.self="closeModal">
      <div class="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div class="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-xl">
          <h2 class="text-xl sm:text-2xl font-bold text-gray-900">
            {{ editMode ? 'Edit Menu' : 'Tambah Menu Baru' }}
          </h2>
        </div>
        
        <form @submit.prevent="handleSubmit" class="p-6 space-y-4">
          <div>
            <label class="label">Nama Menu</label>
            <input v-model="form.nama" type="text" required class="input" placeholder="Nama menu makanan/minuman" />
          </div>
          
          <div>
            <label class="label">Kategori</label>
            <select v-model="form.kategori_id" required class="input">
              <option value="">-- Pilih Kategori --</option>
              <option v-for="kategori in kategoriList" :key="kategori.id" :value="kategori.id">
                {{ kategori.nama }}
              </option>
            </select>
            <p class="text-xs text-gray-500 mt-1">Belum ada kategori? <router-link to="/kategori-menu" class="text-red-600 hover:underline">Tambah di sini</router-link></p>
          </div>
          
          <div>
            <label class="label">Harga</label>
            <input v-model.number="form.harga" type="number" required min="0" class="input" placeholder="Contoh: 25000" />
          </div>
          
          <div>
            <label class="label">Deskripsi (Opsional)</label>
            <textarea v-model="form.deskripsi" class="input" rows="3" placeholder="Deskripsi menu"></textarea>
          </div>
          
          <div class="flex items-center">
            <input v-model="form.is_available" type="checkbox" id="tersedia" class="w-4 h-4 text-red-600 rounded focus:ring-red-500" />
            <label for="tersedia" class="ml-2 text-sm text-gray-700">Menu tersedia</label>
          </div>
          
          <div class="flex flex-col sm:flex-row gap-3 pt-4">
            <button type="submit" class="btn btn-primary flex-1">
              {{ editMode ? 'Update' : 'Simpan' }}
            </button>
            <button type="button" @click="closeModal" class="btn btn-secondary flex-1">Batal</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ShoppingBag } from 'lucide-vue-next'
import api from '@/services/api'
import { useToast } from 'vue-toastification'

const toast = useToast()
const loading = ref(false)
const showModal = ref(false)
const editMode = ref(false)
const menuList = ref([])
const kategoriList = ref([])
const form = ref({
  nama: '',
  kategori_id: '',
  harga: 0,
  deskripsi: '',
  is_available: true
})

onMounted(() => {
  fetchMenu()
  fetchKategori()
})

async function fetchMenu() {
  loading.value = true
  try {
    const response = await api.get('/menu/')
    menuList.value = response.data
  } catch (error) {
    toast.error('Gagal memuat data menu')
  } finally {
    loading.value = false
  }
}

async function fetchKategori() {
  try {
    const response = await api.get('/kategori-menu/')
    kategoriList.value = response.data
  } catch (error) {
    console.error('Gagal memuat kategori')
  }
}

function openCreateModal() {
  editMode.value = false
  form.value = {
    nama: '',
    kategori_id: '',
    harga: 0,
    deskripsi: '',
    is_available: true
  }
  showModal.value = true
}

function openEditModal(menu) {
  editMode.value = true
  form.value = {
    id: menu.id,
    nama: menu.nama,
    kategori_id: menu.kategori_id,
    harga: menu.harga,
    deskripsi: menu.deskripsi || '',
    is_available: menu.is_available
  }
  showModal.value = true
}

function closeModal() {
  showModal.value = false
}

async function handleSubmit() {
  try {
    if (editMode.value) {
      await api.put(`/menu/${form.value.id}`, form.value)
      toast.success('Menu berhasil diupdate')
    } else {
      await api.post('/menu/', form.value)
      toast.success('Menu berhasil ditambahkan')
    }
    closeModal()
    fetchMenu()
  } catch (error) {
    toast.error(editMode.value ? 'Gagal update menu' : 'Gagal menambahkan menu')
  }
}

async function handleDelete(id) {
  if (confirm('Yakin ingin menghapus menu ini?')) {
    try {
      await api.delete(`/menu/${id}`)
      toast.success('Menu berhasil dihapus')
      fetchMenu()
    } catch (error) {
      toast.error('Gagal menghapus menu')
    }
  }
}
</script>
