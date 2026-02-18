<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-600 via-red-700 to-red-800 px-4 py-8">
    <div class="max-w-md w-full bg-white rounded-2xl shadow-2xl p-6 sm:p-8 md:p-10">
      <div class="text-center mb-6 sm:mb-8">
        <div class="w-16 h-16 sm:w-20 sm:h-20 bg-red-600 rounded-full mx-auto flex items-center justify-center mb-4 shadow-lg">
          <ShoppingBag class="w-8 h-8 sm:w-10 sm:h-10 text-white" />
        </div>
        <h1 class="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">RestoApp</h1>
        <p class="text-gray-600 mt-2 text-sm sm:text-base">Restaurant Management System</p>
      </div>
      
      <form @submit.prevent="handleLogin" class="space-y-4 sm:space-y-6">
        <div>
          <label class="label">Username</label>
          <input
            v-model="username"
            type="text"
            required
            class="input text-sm sm:text-base"
            placeholder="Masukkan username"
          />
        </div>
        
        <div>
          <label class="label">Password</label>
          <input
            v-model="password"
            type="password"
            required
            class="input text-sm sm:text-base"
            placeholder="Masukkan password"
          />
        </div>
        
        <button
          type="submit"
          :disabled="loading"
          class="btn btn-primary w-full text-sm sm:text-base py-2.5 sm:py-3"
        >
          {{ loading ? 'Loading...' : 'Login' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ShoppingBag } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const username = ref('')
const password = ref('')
const loading = ref(false)

async function handleLogin() {
  loading.value = true
  try {
    await authStore.login(username.value, password.value)
  } catch (error) {
    // Error handled in store
  } finally {
    loading.value = false
  }
}
</script>
