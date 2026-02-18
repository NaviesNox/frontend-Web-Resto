<template>
  <div>
    <div class="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-4 sm:mb-6">
      <h1 class="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center">
        <Folder class="w-8 h-8 sm:w-10 sm:h-10 mr-2 sm:mr-3 text-red-600" /> Kategori Menu
      </h1>
      <button @click="openCreateModal" class="btn btn-primary w-full sm:w-auto">+ Tambah Kategori</button>
    </div>
    
    <div class="card">
      <div v-if="loading" class="text-center py-8">
        <div class="inline-block w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
        <p class="mt-2 text-gray-600">Loading...</p>
      </div>
      
      <div v-else-if="kategoriList.length === 0" class="border-l-4 border-red-600">
        <div class="flex items-center justify-center py-12">
          <div class="text-center">
            <Folder class="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-4 text-gray-300" />
            <p class="text-gray-600 text-sm sm:text-base">Belum ada kategori menu</p>
            <button @click="openCreateModal" class="btn btn-primary mt-4">
              + Tambah Kategori Pertama
            </button>
          </div>
        </div>
      </div>
      
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div v-for="kategori in kategoriList" :key="kategori.id" 
             class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
          <div class="flex items-start justify-between">
            <div class="flex-1">
              <h3 class="text-lg font-bold text-gray-900">{{ kategori.nama }}</h3>
              <p class="text-sm text-gray-600 mt-1" v-if="kategori.deskripsi">{{ kategori.deskripsi }}</p>
            </div>
            <Folder class="w-8 h-8 text-red-600" />
          </div>
          <div class="flex gap-2 mt-4">
            <button @click="openEditModal(kategori)" class="btn btn-secondary text-sm flex-1">Edit</button>
            <button @click="handleDelete(kategori.id)" class="text-red-600 hover:text-red-900 font-medium text-sm px-3">Hapus</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div v-if="showModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" @click.self="closeModal">
      <div class="bg-white rounded-xl shadow-2xl w-full max-w-md">
        <div class="bg-white border-b border-gray-200 px-6 py-4 rounded-t-xl">
          <h2 class="text-xl sm:text-2xl font-bold text-gray-900">
            {{ editMode ? 'Edit Kategori' : 'Tambah Kategori Baru' }}
          </h2>
        </div>
        
        <form @submit.prevent="handleSubmit" class="p-6 space-y-4">
          <div>
            <label class="label">Nama Kategori</label>
            <input v-model="form.nama" type="text" required class="input" placeholder="Contoh: Makanan Utama, Minuman, Dessert" />
          </div>
          
          <div>
            <label class="label">Deskripsi (Opsional)</label>
            <textarea v-model="form.deskripsi" class="input" rows="3" placeholder="Deskripsi kategori"></textarea>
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
import { Folder } from 'lucide-vue-next'
import api from '@/services/api'
import { useToast } from 'vue-toastification'

const toast = useToast()
const loading = ref(false)
const showModal = ref(false)
const editMode = ref(false)
const kategoriList = ref([])
const form = ref({
  nama: '',
  deskripsi: ''
})

onMounted(() => {
  fetchKategori()
})

async function fetchKategori() {
  loading.value = true
  try {
    const response = await api.get('/kategori-menu/')
    kategoriList.value = response.data
  } catch (error) {
    toast.error('Gagal memuat data kategori')
  } finally {
    loading.value = false
  }
}

function openCreateModal() {
  editMode.value = false
  form.value = { nama: '', deskripsi: '' }
  showModal.value = true
}

function openEditModal(kategori) {
  editMode.value = true
  form.value = { ...kategori }
  showModal.value = true
}

function closeModal() {
  showModal.value = false
}

async function handleSubmit() {
  try {
    if (editMode.value) {
      await api.put(`/kategori-menu/${form.value.id}`, form.value)
      toast.success('Kategori berhasil diupdate')
    } else {
      await api.post('/kategori-menu/', form.value)
      toast.success('Kategori berhasil ditambahkan')
    }
    closeModal()
    fetchKategori()
  } catch (error) {
    toast.error(editMode.value ? 'Gagal update kategori' : 'Gagal menambahkan kategori')
  }
}

async function handleDelete(id) {
  if (confirm('Yakin ingin menghapus kategori ini?')) {
    try {
      await api.delete(`/kategori-menu/${id}`)
      toast.success('Kategori berhasil dihapus')
      fetchKategori()
    } catch (error) {
      toast.error('Gagal menghapus kategori')
    }
  }
}
</script>
