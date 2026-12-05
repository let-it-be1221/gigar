import axios from 'axios'

const defaultApiBase = import.meta.env.DEV ? 'http://localhost:8000/api' : '/api'
const defaultPublicBase = import.meta.env.DEV ? 'http://localhost:8000' : ''

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? defaultApiBase
const PUBLIC_BASE_URL = import.meta.env.VITE_PUBLIC_BASE_URL ?? defaultPublicBase

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  withCredentials: false,
})

// Attach bearer token to all admin requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('gigar_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auto-logout on 401
api.interceptors.response.use(
  (resp) => resp,
  (error) => {
    if (error?.response?.status === 401) {
      localStorage.removeItem('gigar_token')
      localStorage.removeItem('gigar_user')
      // Avoid redirect loops when already on a public page
      if (window.location.pathname.startsWith('/admin')) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  },
)

export { API_BASE_URL, PUBLIC_BASE_URL }
export default api

/* ----- Public endpoints (guest) ----- */
export const publicApi = {
  // Single combined home-page payload — replaces 4 parallel calls.
  home: () => api.get('/public/home'),

  posts: (params = {}) => api.get('/public/posts', { params }),
  featuredPosts: () => api.get('/public/posts/featured'),
  postBySlug: (slug) => api.get(`/public/posts/slug/${slug}`),
  stats: () => api.get('/public/stats'),
  services: () => api.get('/public/services'),
  products: () => api.get('/public/products'),
  carousel: () => api.get('/public/carousel'),
  contact: (payload) => api.post('/public/contact', payload),
  newsletter: (email) => api.post('/public/newsletter', { email }),

  // Customers
  customers: (params = {}) => api.get('/public/customers', { params }),
  featuredCustomers: () => api.get('/public/customers/featured'),
  customerSectors: () => api.get('/public/customers/sectors'),
  customerStats: () => api.get('/public/customers/stats'),
  customerBySlug: (slug) => api.get(`/public/customers/${slug}`),
}

/* ----- Auth ----- */
export const authApi = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (payload) => api.post('/auth/reset-password', payload),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
}

/* ----- Admin endpoints ----- */
export const adminApi = {
  listPosts: (params = {}) => api.get('/admin/posts', { params }),
  getPost: (id) => api.get(`/admin/posts/${id}`),
  createPost: (data) => api.post('/admin/posts', data),
  updatePost: (id, data) => api.put(`/admin/posts/${id}`, data),
  deletePost: (id) => api.delete(`/admin/posts/${id}`),
  toggleFeature: (id) => api.post(`/admin/posts/${id}/feature`),
  uploadMedia: (file) => {
    const fd = new FormData()
    fd.append('file', file)
    return api.post('/admin/media', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  deleteMedia: (path) => api.delete(`/admin/media/${encodeURIComponent(path)}`),
  dashboard: () => api.get('/admin/dashboard'),

  // Carousel slides
  listCarousel: (params = {}) => api.get('/admin/carousel', { params }),
  createCarouselSlide: (data) => api.post('/admin/carousel', data),
  updateCarouselSlide: (id, data) => api.put(`/admin/carousel/${id}`, data),
  deleteCarouselSlide: (id) => api.delete(`/admin/carousel/${id}`),
  toggleCarouselSlide: (id) => api.post(`/admin/carousel/${id}/toggle`),

  // Customers
  listCustomers: (params = {}) => api.get('/admin/customers', { params }),
  createCustomer: (data) => api.post('/admin/customers', data),
  updateCustomer: (id, data) => api.put(`/admin/customers/${id}`, data),
  deleteCustomer: (id) => api.delete(`/admin/customers/${id}`),
  toggleCustomerFeature: (id) => api.post(`/admin/customers/${id}/feature`),

  // Users Management
  listUsers: (params = {}) => api.get('/admin/users', { params }),
  getUser: (id) => api.get(`/admin/users/${id}`),
  createUser: (data) => api.post('/admin/users', data),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  toggleBanUser: (id, reason) => api.post(`/admin/users/${id}/ban`, { reason }),

  // Products & Services Catalog
  listProducts: () => api.get('/admin/products'),
  createProduct: (data) => api.post('/admin/products', data),
  updateProduct: (id, data) => api.put(`/admin/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/admin/products/${id}`),
  toggleProduct: (id) => api.post(`/admin/products/${id}/toggle`),

  listServices: () => api.get('/admin/services'),
  createService: (data) => api.post('/admin/services', data),
  updateService: (id, data) => api.put(`/admin/services/${id}`, data),
  deleteService: (id) => api.delete(`/admin/services/${id}`),
  toggleService: (id) => api.post(`/admin/services/${id}/toggle`),

  // Contact Messages Inbox & Email Configuration
  listMessages: (params = {}) => api.get('/admin/messages', { params }),
  markAllMessagesRead: () => api.post('/admin/messages/read-all'),
  toggleMessageRead: (id) => api.post(`/admin/messages/${id}/read`),
  resendMessage: (id) => api.post(`/admin/messages/${id}/resend`),
  deleteMessage: (id) => api.delete(`/admin/messages/${id}`),
  getEmailSettings: () => api.get('/admin/email-settings'),
  updateEmailSettings: (data) => api.put('/admin/email-settings', data),
  sendTestEmail: (data) => api.post('/admin/email-settings/test', data),
}
