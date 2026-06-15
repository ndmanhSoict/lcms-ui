import axios from 'axios'
import { useAuthStore } from '@/stores/authStore'
import { useUiStore } from '@/stores/uiStore'
import { getApiErrorMessage, getApiSuccessMessage } from './apiError'

const BASE_URL = import.meta.env.VITE_API_URL

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
})

const MUTATION_METHODS = ['post', 'put', 'patch', 'delete']

function isAuthRequest(url = '') {
  return url.includes('/auth/login') || url.includes('/auth/refresh')
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => {
    const requestUrl = res.config.url ?? ''
    const method = res.config.method?.toLowerCase()

    if (!isAuthRequest(requestUrl) && MUTATION_METHODS.includes(method ?? '')) {
      useUiStore.getState().showSnackbar(getApiSuccessMessage(res), 'success')
    }

    return res
  },
  async (error) => {
    const original = error.config
    const requestUrl = original?.url ?? ''

    if (isAuthRequest(requestUrl)) return Promise.reject(error)

    if (error.response?.status === 401 && !original._retry) {
      original._retry = true

      const refreshToken = localStorage.getItem('refreshToken')
      if (!refreshToken) {
        localStorage.clear()
        window.location.href = '/login'
        return Promise.reject(error)
      }

      try {
        const { data } = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken })
        const { accessToken, refreshToken: newRefresh } = data.data
        useAuthStore.getState().setTokens(accessToken, newRefresh)
        original.headers.Authorization = `Bearer ${accessToken}`
        return api(original)
      } catch {
        localStorage.clear()
        window.location.href = '/login'
        return Promise.reject(error)
      }
    }

    const method = original?.method?.toLowerCase()
    if (MUTATION_METHODS.includes(method ?? '')) {
      useUiStore.getState().showSnackbar(getApiErrorMessage(error), 'error')
    }

    return Promise.reject(error)
  },
)
