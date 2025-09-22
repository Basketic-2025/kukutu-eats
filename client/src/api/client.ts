import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api'
const TOKEN_KEY = 'kukuku_access_token'

let accessToken: string | null = null

export const apiClient = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
})

const applyToken = (token: string | null) => {
  if (token) {
    apiClient.defaults.headers.common.Authorization = `Bearer ${token}`
  } else {
    delete apiClient.defaults.headers.common.Authorization
  }
}

export const loadAccessToken = () => {
  if (typeof window === 'undefined') return null
  if (!accessToken) {
    accessToken = window.localStorage.getItem(TOKEN_KEY)
    applyToken(accessToken)
  }
  return accessToken
}

export const setAccessToken = (token: string | null) => {
  accessToken = token
  if (typeof window !== 'undefined') {
    if (token) {
      window.localStorage.setItem(TOKEN_KEY, token)
    } else {
      window.localStorage.removeItem(TOKEN_KEY)
    }
  }
  applyToken(token)
}

loadAccessToken()

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (!error.response) {
      return Promise.reject(error)
    }

    const { config, response } = error
    const requestConfig = config as typeof config & { _retry?: boolean }

    if (
      response.status === 401 &&
      !requestConfig._retry &&
      !requestConfig.url?.includes('/auth/login') &&
      !requestConfig.url?.includes('/auth/refresh')
    ) {
      requestConfig._retry = true
      try {
        const refreshResponse = await apiClient.post('/auth/refresh')
        const newToken: string | undefined = refreshResponse.data.accessToken
        if (newToken) {
          setAccessToken(newToken)
          requestConfig.headers = requestConfig.headers ?? {}
          requestConfig.headers.Authorization = `Bearer ${newToken}`
          return apiClient(requestConfig)
        }
      } catch (refreshError) {
        setAccessToken(null)
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)
