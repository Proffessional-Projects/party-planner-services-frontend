import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  addToCart,
  bookAllCartItems,
  deleteCartItem,
  getCart,
  getCartCount,
  updateCartItem
} from './services'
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

export const useAddToCart = (params?: {
  onSuccess?: (data: AddToCartApiResponse['data']) => void
}) => {
  const { onSuccess } = params ?? {}
  const queryClient = useQueryClient()

  return useMutation<
    { data: AddToCartApiResponse['data']; message: string },
    Error,
    AddToCartPayload
  >({
    mutationKey: [REACT_QUERY_KEYS.CART, REACT_QUERY_KEYS.CART_ADD],
    mutationFn: (payload) => addToCart(payload),
    onSuccess: (response) => {
      // Invalidate cart count query to refetch after adding to cart
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.CART, REACT_QUERY_KEYS.CART_COUNT]
      })
      onSuccess?.(response.data)
    }
  })
}

export const useCartCount = (enabled: boolean) => {
  return useQuery<CartCountResponse, Error>({
    queryKey: [REACT_QUERY_KEYS.CART, REACT_QUERY_KEYS.CART_COUNT],
    queryFn: getCartCount,
    enabled: enabled
  })
}

export const useCart = (enabled: boolean) => {
  return useQuery<CartResponse, Error>({
    queryKey: [REACT_QUERY_KEYS.CART, REACT_QUERY_KEYS.CART_ITEMS],
    queryFn: getCart,
    enabled: enabled
  })
}

export const useDeleteCartItem = () => {
  const queryClient = useQueryClient()

  return useMutation<void, Error, string>({
    mutationFn: deleteCartItem,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.CART, REACT_QUERY_KEYS.CART_COUNT]
      })
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.CART, REACT_QUERY_KEYS.CART_ITEMS]
      })
    }
  })
}

export const useUpdateCartItem = (params?: {
  onSuccess?: (data: UpdateCartItemApiResponse['data']) => void
}) => {
  const { onSuccess } = params ?? {}
  const queryClient = useQueryClient()

  return useMutation<
    { data: UpdateCartItemApiResponse['data']; message: string },
    Error,
    { itemId: string; payload: UpdateCartItemPayload }
  >({
    mutationKey: [REACT_QUERY_KEYS.CART, REACT_QUERY_KEYS.CART_UPDATE],
    mutationFn: ({ itemId, payload }) => updateCartItem(itemId, payload),
    onSuccess: (response) => {
      // Invalidate cart queries to refetch after updating cart item
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.CART, REACT_QUERY_KEYS.CART_COUNT]
      })
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.CART, REACT_QUERY_KEYS.CART_ITEMS]
      })
      onSuccess?.(response.data)
    }
  })
}

export const useBookAllCartItems = (params?: {
  onSuccess?: (data: BookAllCartItemsApiResponse['data']) => void
}) => {
  const { onSuccess } = params ?? {}
  const queryClient = useQueryClient()

  return useMutation<
    { data: BookAllCartItemsApiResponse['data']; message: string },
    Error,
    BookAllCartItemsPayload
  >({
    mutationKey: [REACT_QUERY_KEYS.CART, REACT_QUERY_KEYS.CART_BOOK_ALL],
    mutationFn: (payload) => bookAllCartItems(payload),
    onSuccess: (response) => {
      // Invalidate cart queries to refetch after booking all items
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.CART, REACT_QUERY_KEYS.CART_COUNT]
      })
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.CART, REACT_QUERY_KEYS.CART_ITEMS]
      })
      onSuccess?.(response.data)
    }
  })
}
