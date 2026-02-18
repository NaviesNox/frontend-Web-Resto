import { defineStore } from 'pinia'
import { ref } from 'vue'
import { userService } from '@/services'
import { useToast } from 'vue-toastification'

export const useUserStore = defineStore('users', () => {
  const users = ref([])
  const loading = ref(false)
  const toast = useToast()

  async function fetchUsers() {
    loading.value = true
    try {
      const response = await userService.getAll()
      users.value = response.data
    } catch (error) {
      toast.error('Gagal memuat data user')
    } finally {
      loading.value = false
    }
  }

  async function createUser(data) {
    try {
      await userService.create(data)
      toast.success('User berhasil ditambahkan')
      await fetchUsers()
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Gagal menambahkan user')
      throw error
    }
  }

  async function updateUser(id, data) {
    try {
      await userService.update(id, data)
      toast.success('User berhasil diupdate')
      await fetchUsers()
    } catch (error) {
      toast.error('Gagal mengupdate user')
      throw error
    }
  }

  async function deleteUser(id) {
    try {
      await userService.delete(id)
      toast.success('User berhasil dihapus')
      await fetchUsers()
    } catch (error) {
      toast.error('Gagal menghapus user')
      throw error
    }
  }

  return {
    users,
    loading,
    fetchUsers,
    createUser,
    updateUser,
    deleteUser
  }
})
