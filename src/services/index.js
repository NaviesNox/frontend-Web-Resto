import api from './api'

export const authService = {
  async login(username, password) {
    const formData = new FormData()
    formData.append('username', username)
    formData.append('password', password)
    const response = await api.post('/auth/login', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return response.data
  }
}

export const userService = {
  getAll: (params) => api.get('/users/', { params }),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users/', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`)
}

export const karyawanService = {
  getAll: (params) => api.get('/karyawan/', { params }),
  getById: (id) => api.get(`/karyawan/${id}`),
  create: (data) => api.post('/karyawan/', data),
  update: (id, data) => api.put(`/karyawan/${id}`, data),
  delete: (id) => api.delete(`/karyawan/${id}`)
}

export const kategoriMenuService = {
  getAll: (params) => api.get('/kategori-menu/', { params }),
  getById: (id) => api.get(`/kategori-menu/${id}`),
  create: (data) => api.post('/kategori-menu/', data),
  update: (id, data) => api.put(`/kategori-menu/${id}`, data),
  delete: (id) => api.delete(`/kategori-menu/${id}`)
}

export const menuService = {
  getAll: (params) => api.get('/menu/', { params }),
  getById: (id) => api.get(`/menu/${id}`),
  create: (data) => api.post('/menu/', data),
  update: (id, data) => api.put(`/menu/${id}`, data),
  delete: (id) => api.delete(`/menu/${id}`)
}

export const mejaService = {
  getAll: (params) => api.get('/meja/', { params }),
  getById: (id) => api.get(`/meja/${id}`),
  create: (data) => api.post('/meja/', data),
  update: (id, data) => api.put(`/meja/${id}`, data),
  delete: (id) => api.delete(`/meja/${id}`)
}

export const pesananService = {
  getAll: (params) => api.get('/pesanan/', { params }),
  getById: (id) => api.get(`/pesanan/${id}`),
  create: (data) => api.post('/pesanan/', data),
  update: (id, data) => api.put(`/pesanan/${id}`, data),
  delete: (id) => api.delete(`/pesanan/${id}`)
}

export const transaksiService = {
  getAll: (params) => api.get('/transaksi/', { params }),
  getById: (id) => api.get(`/transaksi/${id}`),
  create: (data) => api.post('/transaksi/', data),
  update: (id, data) => api.put(`/transaksi/${id}`, data),
  delete: (id) => api.delete(`/transaksi/${id}`)
}

export const pembayaranService = {
  getAll: (params) => api.get('/pembayaran/', { params }),
  getById: (id) => api.get(`/pembayaran/${id}`),
  create: (data) => api.post('/pembayaran/', data),
  delete: (id) => api.delete(`/pembayaran/${id}`)
}

export const stokHarianService = {
  getAll: (params) => api.get('/stok-harian/', { params }),
  getById: (id) => api.get(`/stok-harian/${id}`),
  create: (data) => api.post('/stok-harian/', data),
  update: (id, data) => api.put(`/stok-harian/${id}`, data),
  delete: (id) => api.delete(`/stok-harian/${id}`)
}
