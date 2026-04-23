import axios from 'axios'

const api = axios.create({ baseURL: `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000'}/api` })

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('cl_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      const user = JSON.parse(localStorage.getItem('cl_user') || '{}')
      localStorage.clear()
      const route = user.role === 'responder' ? '/responder/login' : user.role === 'hotel_staff' ? '/hotel/login' : '/guest/checkin'
      if (location.pathname !== route) location.href = route
    }
    return Promise.reject(error)
  },
)

export default api
