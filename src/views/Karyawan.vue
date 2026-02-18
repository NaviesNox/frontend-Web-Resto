<template>
  <div>
    <div class="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-4 sm:mb-6">
      <h1 class="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center">
        <Briefcase class="w-8 h-8 sm:w-10 sm:h-10 mr-2 sm:mr-3 text-red-600" /> Karyawan
      </h1>
      <button @click="openCreateModal" class="btn btn-primary w-full sm:w-auto">+ Tambah Karyawan</button>
    </div>
    
    <div class="card">
      <div v-if="loading" class="text-center py-8">
        <div class="inline-block w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
        <p class="mt-2 text-gray-600">Loading...</p>
      </div>
      
      <div v-else-if="karyawanList.length === 0" class="border-l-4 border-red-600">
        <div class="flex items-center justify-center py-12">
          <div class="text-center">
            <Briefcase class="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-4 text-gray-300" />
            <p class="text-gray-600 text-sm sm:text-base">Belum ada data karyawan</p>
            <button @click="openCreateModal" class="btn btn-primary mt-4">
              + Tambah Karyawan Pertama
            </button>
          </div>
        </div>
      </div>
      
      <div v-else>
        <!-- Mobile View: Cards -->
        <div class="block lg:hidden space-y-4">
          <div v-for="karyawan in karyawanList" :key="karyawan.id" 
               class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            <div class="flex justify-between items-start mb-3">
              <div class="flex-1">
                <h3 class="text-lg font-bold text-gray-900">{{ karyawan.nama }}</h3>
                <p class="text-sm text-gray-600 mt-1">{{ karyawan.posisi }}</p>
                <p class="text-sm text-gray-600 mt-1">📞 {{ karyawan.no_telepon }}</p>
              </div>
            </div>
            <div class="flex gap-2">
              <button @click="openEditModal(karyawan)" class="btn btn-secondary text-sm flex-1">Edit</button>
              <button @click="handleDelete(karyawan.id)" class="text-red-600 hover:text-red-900 font-medium text-sm px-3">Hapus</button>
            </div>
          </div>
        </div>

        <!-- Desktop View: Table -->
        <div class="hidden lg:block overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-red-50">
              <tr>
                <th class="px-3 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Nama</th>
                <th class="px-3 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Posisi</th>
                <th class="px-3 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">No. Telepon</th>
                <th class="px-3 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="karyawan in karyawanList" :key="karyawan.id" class="hover:bg-gray-50">
                <td class="px-3 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ karyawan.nama }}</td>
                <td class="px-3 py-4 whitespace-nowrap text-sm text-gray-700">{{ karyawan.posisi }}</td>
                <td class="px-3 py-4 whitespace-nowrap text-sm text-gray-700">{{ karyawan.no_telepon }}</td>
                <td class="px-3 py-4 whitespace-nowrap text-sm space-x-2">
                  <button @click="openEditModal(karyawan)" class="text-blue-600 hover:text-blue-900 font-medium">Edit</button>
                  <button @click="handleDelete(karyawan.id)" class="text-red-600 hover:text-red-900 font-medium">Hapus</button>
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
            {{ editMode ? 'Edit Karyawan' : 'Tambah Karyawan Baru' }}
          </h2>
        </div>
        
        <form @submit.prevent="handleSubmit" class="p-6 space-y-4">
          <div>
            <label class="label">Nama Lengkap</label>
            <input v-model="form.nama" type="text" required class="input" placeholder="Nama lengkap karyawan" />
          </div>
          
          <div>
            <label class="label">Posisi</label>
            <input v-model="form.posisi" type="text" required class="input" placeholder="Contoh: Pramusaji, Chef, Kasir" />
          </div>
          
          <div>
            <label class="label">No. Telepon</label>
            <input v-model="form.no_telepon" type="tel" required class="input" placeholder="08xxxxxxxxxx" />
          </div>
          
          <div>
            <label class="label">Alamat</label>
            <textarea v-model="form.alamat" class="input" rows="3" placeholder="Alamat lengkap"></textarea>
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
import { Briefcase } from 'lucide-vue-next'
import api from '@/services/api'
import { useToast } from 'vue-toastification'

const toast = useToast()
const loading = ref(false)
const showModal = ref(false)
const editMode = ref(false)
const karyawanList = ref([])
const form = ref({
  nama: '',
  posisi: '',
  no_telepon: '',
  alamat: ''
})

onMounted(() => {
  fetchKaryawan()
})

async function fetchKaryawan() {
  loading.value = true
  try {
    const response = await api.get('/karyawan/')
    karyawanList.value = response.data
  } catch (error) {
    toast.error('Gagal memuat data karyawan')
  } finally {
    loading.value = false
  }
}

function openCreateModal() {
  editMode.value = false
  form.value = { nama: '', posisi: '', no_telepon: '', alamat: '' }
  showModal.value = true
}

function openEditModal(karyawan) {
  editMode.value = true
  form.value = { ...karyawan }
  showModal.value = true
}

function closeModal() {
  showModal.value = false
}

async function handleSubmit() {
  try {
    if (editMode.value) {
      await api.put(`/karyawan/${form.value.id}`, form.value)
      toast.success('Karyawan berhasil diupdate')
    } else {
      await api.post('/karyawan/', form.value)
      toast.success('Karyawan berhasil ditambahkan')
    }
    closeModal()
    fetchKaryawan()
  } catch (error) {
    toast.error(editMode.value ? 'Gagal update karyawan' : 'Gagal menambahkan karyawan')
  }
}

async function handleDelete(id) {
  if (confirm('Yakin ingin menghapus karyawan ini?')) {
    try {
      await api.delete(`/karyawan/${id}`)
      toast.success('Karyawan berhasil dihapus')
      fetchKaryawan()
    } catch (error) {
      toast.error('Gagal menghapus karyawan')
    }
  }
}
</script>
