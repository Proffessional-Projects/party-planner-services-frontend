import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'

import type {
  AddToCartApiResponse,
  AddToCartPayload,
  BookAllCartItemsApiResponse,
  BookAllCartItemsPayload,
  CartCountResponse,
  CartResponse,
  UpdateCartItemApiResponse,
  UpdateCartItemPayload
} from './types'

export const addToCart = async (
  payload: AddToCartPayload
): Promise<{ data: AddToCartApiResponse['data']; message: string }> => {
  const response = await axiosInstance.post<AddToCartApiResponse>(
    ENDPOINTS.CART_ADD,
    payload
  )
  return {
    data: response.data.data,
    message: response.data.message
  }
}

export const getCartCount = async (): Promise<CartCountResponse> => {
  const { data } = await axiosInstance.get<CartCountResponse>(
    ENDPOINTS.CART_COUNT
  )
  return data
}

export const getCart = async (): Promise<CartResponse> => {
  const { data } = await axiosInstance.get<CartResponse>(ENDPOINTS.GET_CART)
  return data
}

export const deleteCartItem = async (itemId: string): Promise<void> => {
  await axiosInstance.delete(ENDPOINTS.DELETE_CART_ITEM.replace(':id', itemId))
}

export const updateCartItem = async (
  itemId: string,
  payload: UpdateCartItemPayload
): Promise<{ data: UpdateCartItemApiResponse['data']; message: string }> => {
  const response = await axiosInstance.patch<UpdateCartItemApiResponse>(
    ENDPOINTS.UPDATE_CART_ITEM.replace(':id', itemId),
    payload
  )
  return {
    data: response.data.data,
    message: response.data.message
  }
}

export const bookAllCartItems = async (
  payload: BookAllCartItemsPayload
): Promise<{ data: BookAllCartItemsApiResponse['data']; message: string }> => {
  const response = await axiosInstance.post<BookAllCartItemsApiResponse>(
    ENDPOINTS.CART_BOOK_ALL,
    payload
  )
  return {
    data: response.data.data,
    message: response.data.message
  }
}
