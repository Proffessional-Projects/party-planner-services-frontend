import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'

import type {
  AnalyticsApiResponse,
  CustomerAnalyticsResponse,
  VendorAnalyticsResponse
} from './types'

export const getAnalytics = async (): Promise<
  CustomerAnalyticsResponse | VendorAnalyticsResponse
> => {
  const response = await axiosInstance.get<AnalyticsApiResponse>(
    ENDPOINTS.ANALYTICS
  )

  return response.data.data
}
