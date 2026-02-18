import { defineStore } from 'pinia'
import { ref } from 'vue'
import { menuService } from '@/services'
import { useToast } from 'vue-toastification'

export const useMenuStore = defineStore('menu', () => {
  const menus = ref([])
  const loading = ref(false)
  const toast = useToast()

  async function fetchMenus() {
    loading.value = true
    try {
      const response = await menuService.getAll()
      menus.value = response.data
    } catch (error) {
      toast.error('Gagal memuat data menu')
    } finally {
      loading.value = false
    }
  }

  async function createMenu(data) {
    try {
      await menuService.create(data)
      toast.success('Menu berhasil ditambahkan')
      await fetchMenus()
    } catch (error) {
      toast.error('Gagal menambahkan menu')
      throw error
    }
  }

  async function updateMenu(id, data) {
    try {
      await menuService.update(id, data)
      toast.success('Menu berhasil diupdate')
      await fetchMenus()
    } catch (error) {
      toast.error('Gagal mengupdate menu')
      throw error
    }
  }

  async function deleteMenu(id) {
    try {
      await menuService.delete(id)
      toast.success('Menu berhasil dihapus')
      await fetchMenus()
    } catch (error) {
      toast.error('Gagal menghapus menu')
      throw error
    }
  }

  return {
    menus,
    loading,
    fetchMenus,
    createMenu,
    updateMenu,
    deleteMenu
  }
})
