import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { useQuery } from '@tanstack/react-query'

import { getAnalytics } from './services'
import type {
  CustomerAnalyticsResponse,
  VendorAnalyticsResponse
} from './types'

export const useAnalytics = (enabled: boolean) => {
  return useQuery<CustomerAnalyticsResponse | VendorAnalyticsResponse, Error>({
    queryKey: [REACT_QUERY_KEYS.ANALYTICS],
    queryFn: getAnalytics,
    enabled: enabled
  })
}
