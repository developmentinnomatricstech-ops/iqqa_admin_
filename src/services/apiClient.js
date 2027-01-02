import axios from 'axios'
import { recordHttpActivity } from '../features/history/historyStore'

export const role = 'ADMIN'
const authContext = { role, client: 'web' }
const options = {
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 12000,
  withCredentials: true,
  headers: { Accept: 'application/json' },
}

export const authClient = axios.create(options)
export const apiClient = axios.create(options)
let accessToken
let pendingRefresh
let sessionVersion = 0

export function getAccessToken() {
  return accessToken
}

export function setAccessToken(token) {
  accessToken = token
  sessionVersion += 1
  window.dispatchEvent(new Event('iqqa-auth-changed'))
}

export function apiMessage(error) {
  const response = error.response?.data?.error
  const detail = response?.details?.[0]?.message
  return detail || response?.message || (error.response ? 'The request could not be completed.' : 'Could not reach the server. Check your connection and try again.')
}

export function refreshSession() {
  if (!pendingRefresh) {
    const version = sessionVersion
    pendingRefresh = authClient.post('/auth/refresh', authContext)
      .then(({ data }) => {
        if (version === sessionVersion) {
          accessToken = data.data.accessToken
          window.dispatchEvent(new Event('iqqa-auth-changed'))
        }
        return data.data
      })
      .finally(() => { pendingRefresh = null })
  }
  return pendingRefresh
}

apiClient.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  return config
})

authClient.interceptors.response.use((response) => {
  recordHttpActivity({ method: response.config?.method, url: response.config?.url, statusCode: response.status, ok: true })
  return response
}, (error) => {
  recordHttpActivity({ method: error.config?.method, url: error.config?.url, statusCode: error.response?.status, ok: false, errorMessage: apiMessage(error) })
  throw error
})

apiClient.interceptors.response.use((response) => {
  recordHttpActivity({ method: response.config?.method, url: response.config?.url, statusCode: response.status, ok: true })
  return response
}, async (error) => {
  const request = error.config
  if (error.response?.status !== 401 || !request || request._retried) {
    const message = apiMessage(error)
    const errPayload = error.response?.data?.error
    recordHttpActivity({ method: request?.method, url: request?.url, statusCode: error.response?.status, ok: false, errorMessage: message })
    throw Object.assign(new Error(message), {
      status: error.response?.status,
      code: errPayload?.code,
      details: errPayload?.details,
    })
  }
  request._retried = true
  const version = sessionVersion
  try {
    if (!accessToken || request.headers.Authorization === `Bearer ${accessToken}`) await refreshSession()
  } catch (failure) {
    if (failure.response?.status === 401 && sessionVersion === version) {
      setAccessToken(null)
      window.dispatchEvent(new Event('iqqa-session-expired'))
    }
    const message = apiMessage(failure)
    recordHttpActivity({ method: request?.method, url: request?.url, statusCode: failure.response?.status, ok: false, errorMessage: message })
    throw new Error(message)
  }
  if (version !== sessionVersion || !accessToken) throw new Error('Your session changed. Sign in again.')
  return apiClient(request)
})
