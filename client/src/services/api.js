import axios from 'axios'

const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? '/api' 
  : 'http://localhost:8092/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Add user info to requests if available
api.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  if (user) {
    config.headers['X-User-Id'] = user.id
    config.headers['X-Username'] = user.username
  }
  return config
})

// Guests API
export const guestsAPI = {
  getAll: (search) => {
    const params = search ? { search } : {}
    return api.get('/guests', { params })
  },
  getById: (id) => api.get(`/guests/${id}`),
  create: (data) => api.post('/guests', data),
  update: (id, data) => api.put(`/guests/${id}`, data),
  delete: (id) => api.delete(`/guests/${id}`),
  import: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/guests/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  }
}

// Tables API
export const tablesAPI = {
  getAll: () => api.get('/tables'),
  getByNumber: (number) => api.get(`/tables/${number}`),
  init: () => api.post('/tables/init'),
  create: (data) => api.post('/tables', data),
  update: (id, data) => api.put(`/tables/${id}`, data),
  delete: (id) => api.delete(`/tables/${id}`)
}

// Auth API
export const authAPI = {
  login: (username, password) => api.post('/auth/login', { username, password })
}

// Users API
export const usersAPI = {
  getAll: () => api.get('/users'),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`)
}

// Activity Logs API
export const activityLogsAPI = {
  getAll: (params) => api.get('/activity-logs', { params }),
  getByUser: (userId, params) => api.get(`/activity-logs/user/${userId}`, { params }),
  getAuthHistory: (params) => api.get('/activity-logs/auth/history', { params })
}

export default api

