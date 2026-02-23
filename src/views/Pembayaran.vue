<template>
  <div>
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-4 sm:mb-6">
      <h1 class="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center">
        <CreditCard class="w-8 h-8 sm:w-10 sm:h-10 mr-2 sm:mr-3 text-red-600" /> Pembayaran
      </h1>
      <button @click="openCreateModal" class="btn btn-primary w-full sm:w-auto">+ Catat Pembayaran</button>
    </div>

    <!-- Summary Cards -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
      <div class="bg-white rounded-xl border border-gray-200 p-4">
        <p class="text-xs text-gray-500 uppercase tracking-wide">Total Pembayaran</p>
        <p class="text-2xl font-bold text-gray-900 mt-1">{{ pembayaranList.length }}</p>
      </div>
      <div class="bg-white rounded-xl border border-gray-200 p-4">
        <p class="text-xs text-gray-500 uppercase tracking-wide">Total Diterima</p>
        <p class="text-lg font-bold text-green-600 mt-1">Rp {{ totalDiterima.toLocaleString('id-ID') }}</p>
      </div>
      <div class="bg-white rounded-xl border border-gray-200 p-4 flex items-start gap-3">
        <div class="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
          <Banknote class="w-4 h-4 text-green-600" />
        </div>
        <div>
          <p class="text-xs text-gray-500 uppercase tracking-wide">Cash</p>
          <p class="text-lg font-bold text-gray-900 mt-0.5">{{ totalCash.toLocaleString('id-ID') }}×</p>
        </div>
      </div>
      <div class="bg-white rounded-xl border border-gray-200 p-4 flex items-start gap-3">
        <div class="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0 mt-0.5">
          <QrCode class="w-4 h-4 text-purple-600" />
        </div>
        <div>
          <p class="text-xs text-gray-500 uppercase tracking-wide">QRIS</p>
          <p class="text-lg font-bold text-gray-900 mt-0.5">{{ totalQris.toLocaleString('id-ID') }}×</p>
        </div>
      </div>
    </div>

    <!-- Search -->
    <div class="card mb-4">
      <div class="relative">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input v-model="search" type="text" placeholder="Cari ID, metode, atau nama pelanggan..." class="input pl-9" />
      </div>
    </div>

    <!-- Table Card -->
    <div class="card">
      <div v-if="loading" class="text-center py-8">
        <div class="inline-block w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
        <p class="mt-2 text-gray-600">Loading...</p>
      </div>

      <div v-else-if="filtered.length === 0" class="flex items-center justify-center py-12">
        <div class="text-center">
          <CreditCard class="w-20 h-20 mx-auto mb-4 text-gray-300" />
          <p class="text-gray-600">{{ search ? 'Tidak ada pembayaran yang cocok' : 'Belum ada pembayaran' }}</p>
          <button v-if="!search" @click="openCreateModal" class="btn btn-primary mt-4">+ Catat Pembayaran Pertama</button>
        </div>
      </div>

      <div v-else>
        <!-- Mobile Cards -->
        <div class="block lg:hidden space-y-4">
          <div v-for="p in filtered" :key="p.id"
               class="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow">
            <div class="flex justify-between items-start mb-3">
              <div>
                <span class="text-base font-bold text-gray-900">Pembayaran #{{ p.id }}</span>
                <p class="text-xs text-gray-500 mt-0.5">{{ formatDate(p.created_at) }}</p>
              </div>
              <div :class="metodeBadgeClass(p.metode_pembayaran)" class="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold">
                <component :is="metodeIcon(p.metode_pembayaran)" class="w-3.5 h-3.5" />
                {{ p.metode_pembayaran.toUpperCase() }}
              </div>
            </div>

            <div v-if="p.transaksi?.pesanan?.nama_pelanggan" class="flex items-center gap-2 mb-2">
              <User class="w-3.5 h-3.5 text-gray-400" />
              <span class="text-sm text-gray-700 font-medium">{{ p.transaksi.pesanan.nama_pelanggan }}</span>
            </div>

            <div class="text-xs text-gray-500 mb-3">
              Transaksi #{{ p.transaksi_id }} · Meja {{ p.transaksi?.pesanan?.meja?.nomor_meja || '-' }}
            </div>

            <div class="grid grid-cols-3 gap-2 bg-gray-50 rounded-lg p-2 mb-3 text-center text-xs">
              <div>
                <p class="text-gray-400">Total Tagihan</p>
                <p class="font-semibold text-gray-800">Rp {{ Number(p.transaksi?.total_bayar || 0).toLocaleString('id-ID') }}</p>
              </div>
              <div>
                <p class="text-gray-400">Dibayar</p>
                <p class="font-semibold text-green-600">Rp {{ Number(p.jumlah_bayar).toLocaleString('id-ID') }}</p>
              </div>
              <div>
                <p class="text-gray-400">Kembalian</p>
                <p class="font-semibold text-blue-500">Rp {{ Number(p.kembalian).toLocaleString('id-ID') }}</p>
              </div>
            </div>

            <div class="flex gap-2">
              <button @click="openDetailModal(p)" class="btn btn-secondary text-sm flex-1">Detail</button>
              <button @click="cetakResi(p.id)" class="text-white bg-red-600 hover:bg-red-700 text-sm font-medium px-3 rounded-lg transition-colors flex items-center gap-1">
                <Printer class="w-3.5 h-3.5" /> Resi
              </button>
              <button @click="handleDelete(p.id)" class="text-red-600 border border-red-200 hover:bg-red-50 text-sm font-medium px-3 rounded-lg transition-colors">Hapus</button>
            </div>
          </div>
        </div>

        <!-- Desktop Table -->
        <div class="hidden lg:block overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-red-50">
              <tr>
                <th class="px-4 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">ID</th>
                <th class="px-4 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Metode</th>
                <th class="px-4 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Pelanggan / Transaksi</th>
                <th class="px-4 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Tagihan</th>
                <th class="px-4 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Dibayar</th>
                <th class="px-4 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Kembalian</th>
                <th class="px-4 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Tanggal</th>
                <th class="px-4 py-3 text-left text-xs font-bold text-red-800 uppercase tracking-wider">Aksi</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="p in filtered" :key="p.id" class="hover:bg-gray-50">
                <td class="px-4 py-4 whitespace-nowrap text-sm font-bold text-gray-900">#{{ p.id }}</td>
                <td class="px-4 py-4 whitespace-nowrap">
                  <div :class="metodeBadgeClass(p.metode_pembayaran)" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold">
                    <component :is="metodeIcon(p.metode_pembayaran)" class="w-3.5 h-3.5" />
                    {{ p.metode_pembayaran.toUpperCase() }}
                  </div>
                </td>
                <td class="px-4 py-4 whitespace-nowrap">
                  <p class="text-sm font-semibold text-gray-900">{{ p.transaksi?.pesanan?.nama_pelanggan || '-' }}</p>
                  <p class="text-xs text-gray-500">Trx #{{ p.transaksi_id }} · Meja {{ p.transaksi?.pesanan?.meja?.nomor_meja || '-' }}</p>
                </td>
                <td class="px-4 py-4 whitespace-nowrap text-sm text-gray-700">
                  Rp {{ Number(p.transaksi?.total_bayar || 0).toLocaleString('id-ID') }}
                </td>
                <td class="px-4 py-4 whitespace-nowrap text-sm font-semibold text-green-600">
                  Rp {{ Number(p.jumlah_bayar).toLocaleString('id-ID') }}
                </td>
                <td class="px-4 py-4 whitespace-nowrap text-sm font-semibold text-blue-500">
                  Rp {{ Number(p.kembalian).toLocaleString('id-ID') }}
                </td>
                <td class="px-4 py-4 whitespace-nowrap text-sm text-gray-600">{{ formatDate(p.created_at) }}</td>
                <td class="px-4 py-4 whitespace-nowrap text-sm space-x-2">
                  <button @click="openDetailModal(p)" class="text-blue-600 hover:text-blue-900 font-medium">Detail</button>
                  <button @click="cetakResi(p.id)" class="inline-flex items-center gap-1 text-red-600 hover:text-red-900 font-medium">
                    <Printer class="w-3.5 h-3.5" /> Cetak Resi
                  </button>
                  <button @click="handleDelete(p.id)" class="text-red-600 hover:text-red-900 font-medium">Hapus</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- CREATE MODAL -->
    <div v-if="showModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" @click.self="closeModal">
      <div class="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div class="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-xl flex justify-between items-center">
          <h2 class="text-xl font-bold text-gray-900">Catat Pembayaran</h2>
          <button @click="closeModal"><X class="w-5 h-5 text-gray-400 hover:text-gray-600" /></button>
        </div>

        <form @submit.prevent="handleSubmit" class="p-6 space-y-4">
          <!-- Pilih Transaksi -->
          <div>
            <label class="label">Pilih Transaksi <span class="text-red-500">*</span></label>
            <select v-model="form.transaksi_id" @change="onTransaksiChange" required class="input">
              <option value="">-- Pilih Transaksi --</option>
              <option v-for="t in availableTransaksi" :key="t.id" :value="t.id">
                Trx #{{ t.id }} | Meja {{ t.pesanan?.meja?.nomor_meja || '-' }}
                {{ t.pesanan?.nama_pelanggan ? `| ${t.pesanan.nama_pelanggan}` : '' }}
                | Rp {{ Number(t.total_bayar).toLocaleString('id-ID') }}
              </option>
            </select>
            <p v-if="availableTransaksi.length === 0 && !loadingTransaksi" class="text-xs text-orange-500 mt-1">
              Tidak ada transaksi yang belum dibayar.
            </p>
          </div>

          <!-- Detail transaksi terpilih -->
          <div v-if="selectedTransaksi" class="bg-gray-50 border rounded-xl p-4 space-y-1 text-sm">
            <div class="flex justify-between">
              <span class="text-gray-500">Pelanggan</span>
              <span class="font-semibold text-gray-900">{{ selectedTransaksi.pesanan?.nama_pelanggan || '-' }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-500">Meja</span>
              <span class="font-semibold text-gray-900">Meja {{ selectedTransaksi.pesanan?.meja?.nomor_meja || '-' }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-500">Pelayan</span>
              <span class="font-semibold text-gray-900">{{ selectedTransaksi.pesanan?.karyawan?.nama || '-' }}</span>
            </div>
            <div class="border-t pt-2 mt-2 flex justify-between">
              <span class="font-bold text-gray-800">Total Tagihan</span>
              <span class="font-bold text-red-600 text-base">Rp {{ Number(selectedTransaksi.total_bayar).toLocaleString('id-ID') }}</span>
            </div>
          </div>

          <!-- Pilih Metode -->
          <div>
            <label class="label">Metode Pembayaran <span class="text-red-500">*</span></label>
            <div class="grid grid-cols-2 gap-3">
              <!-- CASH -->
              <button type="button" @click="form.metode_pembayaran = 'cash'; onMetodeChange()"
                :class="form.metode_pembayaran === 'cash'
                  ? 'border-green-500 bg-green-50 ring-2 ring-green-300'
                  : 'border-gray-200 hover:border-green-300 hover:bg-green-50'"
                class="border-2 rounded-xl p-4 flex flex-col items-center gap-2 transition-all">
                <div class="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                  <Banknote class="w-5 h-5 text-green-600" />
                </div>
                <span class="text-sm font-bold text-gray-800">Cash</span>
                <span class="text-xs text-gray-500">Uang Tunai</span>
              </button>
              <!-- QRIS -->
              <button type="button" @click="form.metode_pembayaran = 'qris'; onMetodeChange()"
                :class="form.metode_pembayaran === 'qris'
                  ? 'border-purple-500 bg-purple-50 ring-2 ring-purple-300'
                  : 'border-gray-200 hover:border-purple-300 hover:bg-purple-50'"
                class="border-2 rounded-xl p-4 flex flex-col items-center gap-2 transition-all">
                <div class="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                  <QrCode class="w-5 h-5 text-purple-600" />
                </div>
                <span class="text-sm font-bold text-gray-800">QRIS</span>
                <span class="text-xs text-gray-500">Non Tunai</span>
              </button>
            </div>
          </div>

          <!-- CASH: input jumlah + kembalian -->
          <div v-if="form.metode_pembayaran === 'cash'" class="space-y-3">
            <div>
              <label class="label">Jumlah Dibayar (Rp) <span class="text-red-500">*</span></label>
              <input v-model.number="form.jumlah_bayar" @input="hitungKembalian"
                     type="number" :min="selectedTransaksi?.total_bayar || 0" step="1000"
                     class="input" placeholder="0" required />
            </div>
            <div class="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 flex justify-between items-center">
              <span class="text-sm font-semibold text-gray-700">Kembalian</span>
              <span class="text-xl font-bold" :class="form.kembalian >= 0 ? 'text-blue-600' : 'text-red-500'">
                Rp {{ form.kembalian.toLocaleString('id-ID') }}
              </span>
            </div>
            <p v-if="form.kembalian < 0" class="text-xs text-red-500">Jumlah bayar kurang dari tagihan!</p>
          </div>

          <!-- QRIS: info panel -->
          <div v-if="form.metode_pembayaran === 'qris'" class="space-y-3">
            <div class="border-2 border-dashed border-purple-300 rounded-xl p-6 flex flex-col items-center bg-purple-50">
              <QrCode class="w-16 h-16 text-purple-400 mb-2" />
              <p class="text-sm font-semibold text-purple-700">Scan QRIS untuk Membayar</p>
              <p class="text-xs text-purple-500 mt-1">Arahkan kamera ke QR Code kasir</p>
              <div class="mt-3 bg-white rounded-lg px-4 py-2 border border-purple-200">
                <p class="text-center text-sm text-gray-600">Total:</p>
                <p class="text-center text-lg font-bold text-red-600">
                  Rp {{ Number(selectedTransaksi?.total_bayar || 0).toLocaleString('id-ID') }}
                </p>
              </div>
            </div>
            <p class="text-xs text-gray-500 text-center">Konfirmasi setelah pembayaran berhasil di aplikasi e-wallet pelanggan.</p>
          </div>

          <!-- Total Summary -->
          <div v-if="form.metode_pembayaran" class="bg-red-50 border border-red-100 rounded-xl px-4 py-3 flex justify-between items-center">
            <span class="font-bold text-gray-900">Total Tagihan</span>
            <span class="text-xl font-bold text-red-600">
              Rp {{ Number(selectedTransaksi?.total_bayar || 0).toLocaleString('id-ID') }}
            </span>
          </div>

          <div class="flex gap-3 pt-2">
            <button type="submit"
              :disabled="!form.transaksi_id || !form.metode_pembayaran || submitting || (form.metode_pembayaran === 'cash' && form.kembalian < 0)"
              class="btn btn-primary flex-1 disabled:opacity-50">
              <span v-if="submitting">Memproses...</span>
              <span v-else>Konfirmasi Pembayaran</span>
            </button>
            <button type="button" @click="closeModal" class="btn btn-secondary flex-1">Batal</button>
          </div>
        </form>
      </div>
    </div>

    <!-- DETAIL MODAL -->
    <div v-if="showDetailModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" @click.self="closeDetailModal">
      <div class="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div class="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-xl flex justify-between items-center">
          <h2 class="text-xl font-bold text-gray-900">Detail Pembayaran #{{ detail?.id }}</h2>
          <button @click="closeDetailModal"><X class="w-5 h-5 text-gray-400 hover:text-gray-600" /></button>
        </div>

        <div class="p-6 space-y-5">
          <!-- Metode Banner -->
          <div :class="metodeDetailBg(detail?.metode_pembayaran)"
               class="rounded-xl p-4 flex items-center gap-4">
            <div class="w-12 h-12 rounded-full bg-white bg-opacity-60 flex items-center justify-center flex-shrink-0">
              <component :is="metodeIcon(detail?.metode_pembayaran)" class="w-6 h-6" />
            </div>
            <div class="flex-1">
              <p class="text-xs font-semibold uppercase tracking-wide opacity-70">Metode Pembayaran</p>
              <p class="text-xl font-bold">{{ detail?.metode_pembayaran?.toUpperCase() }}</p>
            </div>
            <div class="text-right">
              <p class="text-xs opacity-70">Ref. Transaksi</p>
              <p class="font-bold text-lg">#{{ detail?.transaksi_id }}</p>
            </div>
          </div>

          <!-- Pelanggan Info -->
          <div v-if="detail?.transaksi?.pesanan?.nama_pelanggan" class="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3">
            <div class="w-9 h-9 rounded-full bg-red-600 flex items-center justify-center flex-shrink-0">
              <span class="text-white text-sm font-bold">{{ detail.transaksi.pesanan.nama_pelanggan.charAt(0).toUpperCase() }}</span>
            </div>
            <div>
              <p class="text-xs text-gray-500">Atas Nama</p>
              <p class="font-bold text-gray-900">{{ detail.transaksi.pesanan.nama_pelanggan }}</p>
            </div>
          </div>

          <!-- Info Grid -->
          <div class="grid grid-cols-2 gap-3">
            <div class="bg-gray-50 rounded-lg p-3">
              <p class="text-xs text-gray-500">Meja</p>
              <p class="font-bold text-gray-900 mt-0.5">{{ detail?.transaksi?.pesanan?.meja?.nomor_meja ? `Meja ${detail.transaksi.pesanan.meja.nomor_meja}` : '-' }}</p>
            </div>
            <div class="bg-gray-50 rounded-lg p-3">
              <p class="text-xs text-gray-500">Pelayan</p>
              <p class="font-bold text-gray-900 mt-0.5">{{ detail?.transaksi?.pesanan?.karyawan?.nama || '-' }}</p>
            </div>
            <div class="bg-gray-50 rounded-lg p-3 col-span-2">
              <p class="text-xs text-gray-500">Waktu Pembayaran</p>
              <p class="font-bold text-gray-900 mt-0.5">{{ formatDate(detail?.created_at) }}</p>
            </div>
          </div>

          <!-- Item Pesanan -->
          <div>
            <h3 class="font-bold text-gray-900 mb-3 flex items-center gap-2">
              <ShoppingCart class="w-4 h-4 text-red-500" /> Item Pesanan
            </h3>
            <div class="border rounded-xl overflow-hidden divide-y divide-gray-100">
              <div v-for="item in detail?.transaksi?.pesanan?.detail_pesanan" :key="item.id"
                   class="flex justify-between items-center px-4 py-3">
                <div>
                  <p class="font-semibold text-gray-900">{{ item.menu?.nama || '-' }}</p>
                  <p class="text-xs text-gray-500">{{ item.jumlah }} × Rp {{ Number(item.harga_satuan).toLocaleString('id-ID') }}</p>
                  <p v-if="item.catatan" class="text-xs text-gray-400 italic">{{ item.catatan }}</p>
                </div>
                <p class="font-bold text-gray-900">Rp {{ Number(item.subtotal).toLocaleString('id-ID') }}</p>
              </div>
            </div>
          </div>

          <!-- Rincian Biaya -->
          <div class="border rounded-xl overflow-hidden">
            <div class="bg-gray-50 px-4 py-2.5 text-xs font-bold text-gray-600 uppercase tracking-wide">Rincian Biaya</div>
            <div class="divide-y divide-gray-100">
              <div class="flex justify-between px-4 py-3 text-sm">
                <span class="text-gray-600">Subtotal</span>
                <span class="font-semibold">Rp {{ Number(detail?.transaksi?.total_harga || 0).toLocaleString('id-ID') }}</span>
              </div>
              <div class="flex justify-between px-4 py-3 text-sm">
                <span class="text-gray-600">Pajak</span>
                <span class="font-semibold text-orange-500">+Rp {{ Number(detail?.transaksi?.pajak || 0).toLocaleString('id-ID') }}</span>
              </div>
              <div class="flex justify-between px-4 py-3 text-sm">
                <span class="text-gray-600">Diskon</span>
                <span class="font-semibold text-blue-500">-Rp {{ Number(detail?.transaksi?.diskon || 0).toLocaleString('id-ID') }}</span>
              </div>
              <div class="flex justify-between px-4 py-3 bg-red-50">
                <span class="font-bold text-gray-900">Total Tagihan</span>
                <span class="font-bold text-red-600">Rp {{ Number(detail?.transaksi?.total_bayar || 0).toLocaleString('id-ID') }}</span>
              </div>
              <div class="flex justify-between px-4 py-3 text-sm">
                <span class="text-gray-600">Jumlah Dibayar</span>
                <span class="font-semibold text-green-600">Rp {{ Number(detail?.jumlah_bayar || 0).toLocaleString('id-ID') }}</span>
              </div>
              <div v-if="detail?.metode_pembayaran === 'cash'" class="flex justify-between px-4 py-3 bg-blue-50">
                <span class="font-bold text-gray-900">Kembalian</span>
                <span class="font-bold text-blue-600">Rp {{ Number(detail?.kembalian || 0).toLocaleString('id-ID') }}</span>
              </div>
            </div>
          </div>

          <div class="flex gap-3">
            <button @click="cetakResi(detail?.id)" class="btn btn-primary flex-1 flex items-center justify-center gap-2">
              <Printer class="w-4 h-4" /> Cetak Resi
            </button>
            <button @click="closeDetailModal" class="btn btn-secondary flex-1">Tutup</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { CreditCard, Banknote, QrCode, Search, X, User, ShoppingCart, Printer } from 'lucide-vue-next'
import api from '@/services/api'
import { useToast } from 'vue-toastification'

const toast = useToast()
const router = useRouter()
const loading = ref(false)
const loadingTransaksi = ref(false)
const submitting = ref(false)
const showModal = ref(false)
const showDetailModal = ref(false)
const pembayaranList = ref([])
const transaksiList = ref([])
const availableTransaksi = ref([])
const selectedTransaksi = ref(null)
const detail = ref(null)
const search = ref('')

const form = ref({
  transaksi_id: '',
  metode_pembayaran: '',
  jumlah_bayar: 0,
  kembalian: 0
})

// Computed
const filtered = computed(() => {
  if (!search.value.trim()) return pembayaranList.value
  const q = search.value.toLowerCase()
  return pembayaranList.value.filter(p =>
    String(p.id).includes(q) ||
    String(p.transaksi_id).includes(q) ||
    (p.metode_pembayaran || '').toLowerCase().includes(q) ||
    (p.transaksi?.pesanan?.nama_pelanggan || '').toLowerCase().includes(q) ||
    (p.transaksi?.pesanan?.meja?.nomor_meja || '').toString().includes(q)
  )
})

const totalDiterima = computed(() => pembayaranList.value.reduce((s, p) => s + (p.jumlah_bayar || 0), 0))
const totalCash = computed(() => pembayaranList.value.filter(p => p.metode_pembayaran === 'cash').length)
const totalQris = computed(() => pembayaranList.value.filter(p => p.metode_pembayaran === 'qris').length)

onMounted(() => fetchPembayaran())

async function fetchPembayaran() {
  loading.value = true
  try {
    const res = await api.get('/pembayaran/')
    pembayaranList.value = res.data
  } catch {
    toast.error('Gagal memuat data pembayaran')
  } finally {
    loading.value = false
  }
}

async function fetchAvailableTransaksi() {
  loadingTransaksi.value = true
  try {
    const [trxRes, bayarRes] = await Promise.all([
      api.get('/transaksi/'),
      api.get('/pembayaran/')
    ])
    const sudahDibayar = bayarRes.data.map(b => b.transaksi_id)
    availableTransaksi.value = trxRes.data.filter(t => !sudahDibayar.includes(t.id))
  } catch {
    toast.error('Gagal memuat data transaksi')
  } finally {
    loadingTransaksi.value = false
  }
}

function onTransaksiChange() {
  selectedTransaksi.value = availableTransaksi.value.find(t => t.id === form.value.transaksi_id) || null
  form.value.jumlah_bayar = selectedTransaksi.value?.total_bayar || 0
  form.value.kembalian = 0
  form.value.metode_pembayaran = ''
}

function onMetodeChange() {
  if (form.value.metode_pembayaran === 'qris') {
    form.value.jumlah_bayar = selectedTransaksi.value?.total_bayar || 0
    form.value.kembalian = 0
  } else {
    form.value.jumlah_bayar = selectedTransaksi.value?.total_bayar || 0
    hitungKembalian()
  }
}

function hitungKembalian() {
  const tagihan = selectedTransaksi.value?.total_bayar || 0
  form.value.kembalian = (form.value.jumlah_bayar || 0) - tagihan
}

function openCreateModal() {
  form.value = { transaksi_id: '', metode_pembayaran: '', jumlah_bayar: 0, kembalian: 0 }
  selectedTransaksi.value = null
  fetchAvailableTransaksi()
  showModal.value = true
}

function closeModal() {
  showModal.value = false
}

function openDetailModal(p) {
  detail.value = p
  showDetailModal.value = true
}

function closeDetailModal() {
  showDetailModal.value = false
  detail.value = null
}

async function handleSubmit() {
  if (form.value.metode_pembayaran === 'cash' && form.value.kembalian < 0) {
    toast.warning('Jumlah bayar kurang dari tagihan!')
    return
  }
  submitting.value = true
  try {
    await api.post('/pembayaran/', {
      transaksi_id: form.value.transaksi_id,
      metode_pembayaran: form.value.metode_pembayaran,
      jumlah_bayar: form.value.jumlah_bayar,
      kembalian: form.value.metode_pembayaran === 'qris' ? 0 : form.value.kembalian
    })
    toast.success('Pembayaran berhasil dicatat')
    closeModal()
    await fetchPembayaran()
  } catch (err) {
    const msg = err.response?.data?.detail || 'Gagal mencatat pembayaran'
    toast.error(msg)
  } finally {
    submitting.value = false
  }
}

function cetakResi(id) {
  if (!id) return
  const url = router.resolve({ name: 'CetakResi', params: { id } }).href
  window.open(url, '_blank')
}

async function handleDelete(id) {
  if (confirm('Yakin ingin menghapus data pembayaran ini?')) {
    try {
      await api.delete(`/pembayaran/${id}`)
      toast.success('Pembayaran berhasil dihapus')
      fetchPembayaran()
    } catch {
      toast.error('Gagal menghapus pembayaran')
    }
  }
}

// Helpers
function metodeIcon(metode) {
  return metode === 'qris' ? QrCode : Banknote
}

function metodeBadgeClass(metode) {
  if (metode === 'qris') return 'bg-purple-100 text-purple-700'
  return 'bg-green-100 text-green-700'
}

function metodeDetailBg(metode) {
  if (metode === 'qris') return 'bg-purple-100 text-purple-800'
  return 'bg-green-100 text-green-800'
}

function formatDate(date) {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('id-ID', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}
</script>
