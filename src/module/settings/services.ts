import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'
import type { User } from '@/module/auth/types'

import type {
  ChangePasswordApiResponse,
  ChangePasswordRequest,
  GetUserApiResponse,
  UpdateUserApiResponse,
  UpdateUserDto
} from './types'

export const updateUser = async (data: UpdateUserDto): Promise<User | null> => {
  const response = await axiosInstance.patch<UpdateUserApiResponse>(
    ENDPOINTS.USER,
    data
  )

  return response.data?.data ?? null
}

export const getUser = async (): Promise<User | null> => {
  const response = await axiosInstance.get<GetUserApiResponse>(ENDPOINTS.USER)

  return response.data?.data ?? null
}

export const changePassword = async (
  data: ChangePasswordRequest
): Promise<null> => {
  const response = await axiosInstance.post<ChangePasswordApiResponse>(
    ENDPOINTS.CHANGE_PASSWORD,
    data
  )

  return response.data?.data ?? null
}
