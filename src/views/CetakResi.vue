<template>
  <div class="min-h-screen bg-gray-100 flex flex-col items-center py-8 px-4 print:bg-white print:p-0 print:block">

    <!-- Action Bar (hidden on print) -->
    <div class="no-print flex gap-3 mb-6 w-full max-w-sm">
      <button @click="handlePrint"
        class="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-xl shadow transition-colors">
        <Printer class="w-5 h-5" /> Cetak Resi
      </button>
      <button @click="handleClose"
        class="flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-700 font-bold py-3 px-5 rounded-xl shadow border border-gray-200 transition-colors">
        <X class="w-4 h-4" />
      </button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="no-print flex flex-col items-center gap-3 mt-20 text-gray-500">
      <div class="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
      <p class="text-sm">Memuat data resi...</p>
    </div>

    <!-- Error -->
    <div v-else-if="error" class="no-print flex flex-col items-center gap-3 mt-20 text-red-500">
      <p class="font-bold text-lg">Resi tidak ditemukan</p>
      <p class="text-sm text-gray-500">{{ error }}</p>
      <button @click="handleClose" class="mt-2 bg-red-600 text-white px-6 py-2 rounded-lg font-semibold">Kembali</button>
    </div>

    <!-- Receipt -->
    <div v-else-if="resi"
      id="receipt"
      class="bg-white w-full max-w-sm shadow-lg rounded-xl print:shadow-none print:rounded-none print:max-w-full receipt-paper">

      <!-- Header -->
      <div class="text-center px-6 pt-6 pb-4 border-b border-dashed border-gray-300">
        <div class="w-14 h-14 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-3">
          <Utensils class="w-7 h-7 text-white" />
        </div>
        <h1 class="text-2xl font-black text-gray-900 tracking-tight">RestoApp</h1>
        <p class="text-xs text-gray-500 mt-0.5">Sistem Manajemen Restoran</p>
        <p class="text-xs text-gray-400 mt-1">Jl. Restoran No. 1, Kota Makanan</p>
      </div>

      <!-- Receipt Meta -->
      <div class="px-6 py-4 border-b border-dashed border-gray-300 text-xs text-gray-600 space-y-1.5">
        <div class="flex justify-between">
          <span class="text-gray-400">No. Resi</span>
          <span class="font-bold text-gray-900">#{{ String(resi.id).padStart(6, '0') }}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-gray-400">Tanggal</span>
          <span class="font-semibold">{{ formatDate(resi.created_at) }}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-gray-400">Meja</span>
          <span class="font-semibold">{{ resi.transaksi?.pesanan?.meja?.nomor_meja ? `Meja ${resi.transaksi.pesanan.meja.nomor_meja}` : '-' }}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-gray-400">Kasir / Pelayan</span>
          <span class="font-semibold">{{ resi.transaksi?.pesanan?.karyawan?.nama || '-' }}</span>
        </div>
        <div v-if="resi.transaksi?.pesanan?.nama_pelanggan" class="flex justify-between">
          <span class="text-gray-400">Pelanggan</span>
          <span class="font-semibold">{{ resi.transaksi.pesanan.nama_pelanggan }}</span>
        </div>
      </div>

      <!-- Items -->
      <div class="px-6 py-4 border-b border-dashed border-gray-300">
        <p class="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Item Pesanan</p>
        <div class="space-y-2">
          <div
            v-for="item in resi.transaksi?.pesanan?.detail_pesanan"
            :key="item.id"
            class="flex justify-between items-start text-xs gap-2"
          >
            <div class="flex-1 min-w-0">
              <p class="font-semibold text-gray-900 leading-tight">{{ item.menu?.nama || '-' }}</p>
              <p class="text-gray-400">{{ item.jumlah }} × Rp {{ formatNumber(item.harga_satuan) }}</p>
              <p v-if="item.catatan" class="text-gray-400 italic text-[10px]">Catatan: {{ item.catatan }}</p>
            </div>
            <p class="font-bold text-gray-900 whitespace-nowrap">Rp {{ formatNumber(item.subtotal) }}</p>
          </div>
        </div>
      </div>

      <!-- Bill Summary -->
      <div class="px-6 py-4 border-b border-dashed border-gray-300 text-xs space-y-1.5">
        <div class="flex justify-between text-gray-600">
          <span>Subtotal</span>
          <span>Rp {{ formatNumber(resi.transaksi?.total_harga) }}</span>
        </div>
        <div v-if="resi.transaksi?.pajak > 0" class="flex justify-between text-orange-500">
          <span>Pajak</span>
          <span>+Rp {{ formatNumber(resi.transaksi.pajak) }}</span>
        </div>
        <div v-if="resi.transaksi?.diskon > 0" class="flex justify-between text-blue-500">
          <span>Diskon</span>
          <span>-Rp {{ formatNumber(resi.transaksi.diskon) }}</span>
        </div>
        <div class="flex justify-between font-black text-base text-gray-900 pt-1.5 border-t border-gray-200">
          <span>TOTAL</span>
          <span class="text-red-600">Rp {{ formatNumber(resi.transaksi?.total_bayar) }}</span>
        </div>
      </div>

      <!-- Payment Info -->
      <div class="px-6 py-4 border-b border-dashed border-gray-300 text-xs space-y-1.5">
        <div class="flex justify-between items-center">
          <span class="text-gray-400">Metode Bayar</span>
          <span :class="metodeBadgeClass(resi.metode_pembayaran)"
            class="px-2.5 py-0.5 rounded-full font-bold uppercase text-[11px]">
            {{ resi.metode_pembayaran }}
          </span>
        </div>
        <div class="flex justify-between text-gray-600">
          <span>Jumlah Dibayar</span>
          <span class="font-semibold text-green-600">Rp {{ formatNumber(resi.jumlah_bayar) }}</span>
        </div>
        <div v-if="resi.metode_pembayaran === 'cash'" class="flex justify-between font-semibold">
          <span class="text-gray-600">Kembalian</span>
          <span class="text-blue-600">Rp {{ formatNumber(resi.kembalian) }}</span>
        </div>
      </div>

      <!-- Footer -->
      <div class="px-6 pt-4 pb-6 text-center">
        <p class="text-xs font-bold text-gray-700">*** Terima Kasih ***</p>
        <p class="text-[10px] text-gray-400 mt-1">Simpan resi ini sebagai bukti pembayaran</p>
        <p class="text-[10px] text-gray-400">Selamat makan & datang lagi!</p>

        <!-- Barcode visual representation -->
        <div class="mt-4 flex justify-center gap-0.5">
          <div v-for="n in 42" :key="n"
            :style="{ width: n % 3 === 0 ? '3px' : '1.5px', height: n % 5 === 0 ? '32px' : '24px' }"
            class="bg-gray-800 rounded-sm"></div>
        </div>
        <p class="text-[9px] text-gray-400 mt-1.5 font-mono tracking-widest">
          {{ String(resi.id).padStart(6, '0') }}-{{ String(resi.transaksi_id).padStart(6, '0') }}
        </p>
      </div>
    </div><!-- end receipt -->

    <!-- Print hint (hidden on print) -->
    <p v-if="resi" class="no-print text-xs text-gray-400 mt-4 text-center">
      Gunakan tombol <strong>Cetak Resi</strong> atau tekan <kbd class="bg-gray-200 px-1 rounded">Ctrl+P</kbd>
    </p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Printer, X, Utensils } from 'lucide-vue-next'
import api from '@/services/api'

const route = useRoute()
const router = useRouter()

const resi = ref(null)
const loading = ref(true)
const error = ref(null)

onMounted(async () => {
  await fetchResi()
})

async function fetchResi() {
  loading.value = true
  error.value = null
  try {
    const res = await api.get(`/pembayaran/${route.params.id}/resi`)
    resi.value = res.data
  } catch (err) {
    error.value = err.response?.data?.detail || 'Terjadi kesalahan saat memuat resi'
  } finally {
    loading.value = false
  }
}

function handlePrint() {
  window.print()
}

function handleClose() {
  if (window.history.length > 1) {
    window.close()
  } else {
    router.push('/pembayaran')
  }
}

function formatDate(date) {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('id-ID', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatNumber(val) {
  return Number(val || 0).toLocaleString('id-ID')
}

function metodeBadgeClass(metode) {
  if (metode === 'qris') return 'bg-purple-100 text-purple-700'
  if (metode === 'debit') return 'bg-blue-100 text-blue-700'
  if (metode === 'credit') return 'bg-orange-100 text-orange-700'
  if (metode === 'transfer') return 'bg-teal-100 text-teal-700'
  return 'bg-green-100 text-green-700'
}
</script>

<style>
@media print {
  /* Hide everything except the receipt */
  body * {
    visibility: hidden;
  }
  #receipt,
  #receipt * {
    visibility: visible;
  }
  #receipt {
    position: fixed;
    left: 0;
    top: 0;
    width: 80mm;  /* Standard thermal paper width */
    box-shadow: none !important;
    border-radius: 0 !important;
  }
  @page {
    size: 80mm auto;
    margin: 4mm;
  }
}

.no-print {
  display: flex;
}

@media print {
  .no-print {
    display: none !important;
  }
}

.receipt-paper {
  font-family: 'Courier New', Courier, monospace;
}
</style>
