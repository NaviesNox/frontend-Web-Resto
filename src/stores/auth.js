import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authService } from '@/services'
import { useToast } from 'vue-toastification'
import router from '@/router'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || null)
  const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))
  const toast = useToast()

  const isAuthenticated = computed(() => !!token.value)

  async function login(username, password) {
    try {
      const data = await authService.login(username, password)
      token.value = data.access_token
      
      // Decode JWT to get user info (simple base64 decode)
      const payload = JSON.parse(atob(data.access_token.split('.')[1]))
      user.value = {
        username: payload.sub,
        role: payload.role
      }
      
      localStorage.setItem('token', data.access_token)
      localStorage.setItem('user', JSON.stringify(user.value))
      
      toast.success('Login berhasil!')
      router.push('/')
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Login gagal')
      throw error
    }
  }

  function logout() {
    token.value = null
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    toast.info('Anda telah logout')
    router.push('/login')
  }

  return {
    token,
    user,
    isAuthenticated,
    login,
    logout
  }
})
