import { defineStore } from 'pinia'
import { ref } from 'vue'
import { pesananService } from '@/services'
import { useToast } from 'vue-toastification'

export const usePesananStore = defineStore('pesanan', () => {
  const pesanans = ref([])
  const loading = ref(false)
  const toast = useToast()

  async function fetchPesanans() {
    loading.value = true
    try {
      const response = await pesananService.getAll()
      pesanans.value = response.data
    } catch (error) {
      toast.error('Gagal memuat data pesanan')
    } finally {
      loading.value = false
    }
  }

  async function createPesanan(data) {
    try {
      await pesananService.create(data)
      toast.success('Pesanan berhasil ditambahkan')
      await fetchPesanans()
    } catch (error) {
      toast.error('Gagal menambahkan pesanan')
      throw error
    }
  }

  async function updatePesanan(id, data) {
    try {
      await pesananService.update(id, data)
      toast.success('Pesanan berhasil diupdate')
      await fetchPesanans()
    } catch (error) {
      toast.error('Gagal mengupdate pesanan')
      throw error
    }
  }

  async function deletePesanan(id) {
    try {
      await pesananService.delete(id)
      toast.success('Pesanan berhasil dihapus')
      await fetchPesanans()
    } catch (error) {
      toast.error('Gagal menghapus pesanan')
      throw error
    }
  }

  return {
    pesanans,
    loading,
    fetchPesanans,
    createPesanan,
    updatePesanan,
    deletePesanan
  }
})
