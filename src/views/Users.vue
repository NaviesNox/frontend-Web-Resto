<template>
  <div>
    <div class="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-4 sm:mb-6">
      <h1 class="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center">
        <User class="w-8 h-8 sm:w-10 sm:h-10 mr-2 sm:mr-3 text-red-600" /> Users
      </h1>
      <button @click="openCreateModal" class="btn btn-primary w-full sm:w-auto">
        + Tambah User
      </button>
    </div>

    <div class="card">
      <div v-if="userStore.loading" class="text-center py-8">
        <div class="inline-block w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
        <p class="mt-2 text-gray-600">Loading...</p>
      </div>
      
      <div v-else>
        <!-- Mobile View: Cards -->
        <div class="block lg:hidden space-y-4">
          <div v-for="user in userStore.users" :key="user.id" 
               class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            <div class="flex justify-between items-start mb-3">
              <div class="flex-1">
                <h3 class="text-lg font-bold text-gray-900">{{ user.username }}</h3>
                <p class="text-sm text-gray-600 mt-1">{{ user.email }}</p>
                <div class="flex items-center gap-2 mt-2">
                  <span class="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                    {{ user.role }}
                  </span>
                  <span :class="user.is_active ? 'text-green-600' : 'text-red-600'" class="text-xs font-medium">
                    {{ user.is_active ? 'Active' : 'Inactive' }}
                  </span>
                </div>
              </div>
            </div>
            <div class="flex gap-2">
              <button @click="openEditModal(user)" class="btn btn-secondary text-sm flex-1">Edit</button>
              <button @click="handleDelete(user.id)" class="text-red-600 hover:text-red-900 font-medium text-sm px-3">Delete</button>
            </div>
          </div>
        </div>

        <!-- Desktop View: Table -->
        <div class="hidden lg:block overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-red-50">
              <tr>
                <th class="px-3 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">ID</th>
                <th class="px-3 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Username</th>
                <th class="px-3 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Email</th>
                <th class="px-3 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Role</th>
                <th class="px-3 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Status</th>
                <th class="px-3 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="user in userStore.users" :key="user.id" class="hover:bg-gray-50">
                <td class="px-3 py-4 whitespace-nowrap text-sm">{{ user.id }}</td>
                <td class="px-3 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ user.username }}</td>
                <td class="px-3 py-4 whitespace-nowrap text-sm text-gray-600">{{ user.email }}</td>
                <td class="px-3 py-4 whitespace-nowrap">
                  <span class="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                    {{ user.role }}
                  </span>
                </td>
                <td class="px-3 py-4 whitespace-nowrap">
                  <span :class="user.is_active ? 'text-green-600' : 'text-red-600'" class="text-sm font-medium">
                    {{ user.is_active ? 'Active' : 'Inactive' }}
                  </span>
                </td>
                <td class="px-3 py-4 whitespace-nowrap text-sm space-x-2">
                  <button @click="openEditModal(user)" class="text-blue-600 hover:text-blue-900 font-medium">
                    Edit
                  </button>
                  <button @click="handleDelete(user.id)" class="text-red-600 hover:text-red-900 font-medium">
                    Delete
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div v-if="showModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div class="sticky top-0 bg-white border-b border-gray-200 px-4 sm:px-6 py-4 rounded-t-2xl">
          <h2 class="text-xl sm:text-2xl font-bold text-gray-900">{{ editMode ? 'Edit User' : 'Tambah User' }}</h2>
        </div>
        
        <form @submit.prevent="handleSubmit" class="p-4 sm:p-6 space-y-4">
          <div>
            <label class="label">Username</label>
            <input v-model="form.username" type="text" required class="input" />
          </div>
          
          <div>
            <label class="label">Email</label>
            <input v-model="form.email" type="email" required class="input" />
          </div>
          
          <div v-if="!editMode">
            <label class="label">Password</label>
            <input v-model="form.password" type="password" required class="input" />
          </div>
          
          <div>
            <label class="label">Role</label>
            <select v-model="form.role" required class="input">
              <option value="admin">Admin</option>
              <option value="manager">Manager</option>
              <option value="kasir">Kasir</option>
              <option value="pramusaji">Pramusaji</option>
            </select>
          </div>
          
          <div class="flex flex-col sm:flex-row gap-2 sm:gap-3 pt-4">
            <button type="button" @click="closeModal" class="btn btn-secondary w-full sm:w-auto order-2 sm:order-1">
              Batal
            </button>
            <button type="submit" class="btn btn-primary w-full sm:flex-1 order-1 sm:order-2">
              {{ editMode ? 'Update' : 'Simpan' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { User } from 'lucide-vue-next'
import { useUserStore } from '@/stores/users'

const userStore = useUserStore()
const showModal = ref(false)
const editMode = ref(false)
const form = ref({
  username: '',
  email: '',
  password: '',
  role: 'kasir'
})

onMounted(() => {
  userStore.fetchUsers()
})

function openCreateModal() {
  editMode.value = false
  form.value = { username: '', email: '', password: '', role: 'kasir' }
  showModal.value = true
}

function openEditModal(user) {
  editMode.value = true
  form.value = { ...user }
  showModal.value = true
}

function closeModal() {
  showModal.value = false
}

async function handleSubmit() {
  try {
    if (editMode.value) {
      await userStore.updateUser(form.value.id, form.value)
    } else {
      await userStore.createUser(form.value)
    }
    closeModal()
  } catch (error) {
    // Error handled in store
  }
}

async function handleDelete(id) {
  if (confirm('Yakin ingin menghapus user ini?')) {
    await userStore.deleteUser(id)
  }
}
</script>
