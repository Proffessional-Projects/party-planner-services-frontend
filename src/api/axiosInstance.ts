import toast from 'react-hot-toast'
import axios from 'axios'

import strings from '@/locales/en.json'

import { useAuthStore } from '../module/auth/store'

const { common } = strings

let hasShownInternetError = false
let isNetworkDown = false

const isBrowserOffline = () =>
  typeof navigator !== 'undefined' && navigator?.onLine === false

// Reset the flags when browser comes back online
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    hasShownInternetError = false
    isNetworkDown = false
  })
}

const isTimeoutError = (error: unknown) => {
  if (!axios.isAxiosError(error)) return false

  // Axios timeout / abort cases (prevents infinite loading)
  return (
    error.code === 'ECONNABORTED' ||
    error.message.toLowerCase().includes('timeout') ||
    error.name === 'CanceledError'
  )
}

const shouldShowNoInternetError = (error: unknown) => {
  if (isBrowserOffline()) return true
  if (isTimeoutError(error)) return true

  if (!axios.isAxiosError(error)) return false

  // In Axios v1, network failures often come as ERR_NETWORK with no response.
  const hasNoResponse = error.response === undefined
  return (
    error.code === 'ERR_INTERNET_DISCONNECTED' ||
    (hasNoResponse && error.message === 'Network Error')
  )
}

const axiosInstance = axios.create({
  baseURL: import.meta.env['VITE_BACKEND_URL']
})

// Request Interceptor: Attach token if available
axiosInstance.interceptors.request.use(
  (config) => {
    // Block requests if network is down to prevent continuous retries
    if (isNetworkDown) {
      return Promise.reject(new Error(common.noInternetConnection))
    }

    // Prevent requests from "hanging" when the browser is offline
    if (isBrowserOffline()) {
      isNetworkDown = true
      const method = (config.method ?? '').toLowerCase()
      const isActionRequest = method !== 'get'

      if (
        isActionRequest &&
        !config.skipSuccessToast &&
        !hasShownInternetError
      ) {
        toast.error(common.noInternetConnection)
        hasShownInternetError = true
      }
      return Promise.reject(new Error(common.noInternetConnection))
    }

    // Ensure requests don't hang forever in edge network failures
    config.timeout ??= 20000

    const { token } = useAuthStore.getState()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response Interceptor: Handle success and errors
axiosInstance.interceptors.response.use(
  (response) => {
    // Reset network down flag on successful response
    isNetworkDown = false

    // Check application-level status codes in response body
    const { data } = response
    const method = (response.config.method ?? '').toLowerCase()

    // Check for status codes in response body (some APIs return 200 with error status)
    if (data?.status !== undefined && data.status >= 400) {
      const { message } = data
      if (message) {
        toast.error(message)
      }
      return Promise.reject(new Error(message))
    }

    // Show success toast if message exists and status is success (non-GET only)
    // Skip toast if skipSuccessToast flag is set in config
    if (method !== 'get' && !response.config.skipSuccessToast) {
      toast.success(data.message)
    }

    return response
  },
  (error) => {
    if (shouldShowNoInternetError(error)) {
      // Mark network as down to prevent continuous retries
      isNetworkDown = true

      const method = (error.config?.method ?? '').toLowerCase()
      const isActionRequest = method !== 'get'

      if (
        isActionRequest &&
        !error.config?.skipSuccessToast &&
        !hasShownInternetError
      ) {
        toast.error(common.noInternetConnection)
        hasShownInternetError = true
      }
      return Promise.reject(new Error(common.noInternetConnection))
    }

    const status = error.response?.status
    const message = error.response?.data?.message || error.response?.data?.error

    const { logout, token } = useAuthStore.getState()

    if (status === 401) {
      // Only force-logout when we actually had a session.
      // This prevents infinite reload loops on public endpoints for logged-out users.
      if (token) {
        logout()
        // TODO: Redirect to login page instead of reloading the page
        window.location.reload()
        return Promise.reject(
          new Error('Session expired. Please log in again.')
        )
      }
      return Promise.reject(new Error(message || 'Unauthorized'))
    }

    if (message) {
      toast.error(message)
      return Promise.reject(new Error(message))
    }

    return Promise.reject(new Error('Something went wrong'))
  }
)

export default axiosInstance
