<template>
  <div>
    <div class="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-4 sm:mb-6">
      <h1 class="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center">
        <Package class="w-8 h-8 sm:w-10 sm:h-10 mr-2 sm:mr-3 text-red-600" /> Stok Harian
      </h1>
      <button class="btn btn-primary w-full sm:w-auto">+ Update Stok</button>
    </div>
    
    <div class="card border-l-4 border-red-600">
      <div class="flex items-center justify-center py-12">
        <div class="text-center">
          <Package class="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-4 text-gray-300" />
          <p class="text-gray-600 text-sm sm:text-base">Data stok harian akan ditampilkan di sini</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { Package } from 'lucide-vue-next'
</script>
