import 'axios'

declare module 'axios' {
  export interface AxiosRequestConfig {
    skipSuccessToast?: boolean
  }

  export interface InternalAxiosRequestConfig {
    skipSuccessToast?: boolean
  }
}
