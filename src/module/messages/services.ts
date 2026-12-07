import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'

import type {
  ChatRoomsApiResponse,
  ChatRoomsFilters,
  CreateThreadPayload,
  GetMessagesFilters,
  GetMessageThreadsFilters,
  Message,
  MessageApiResponse,
  MessagesApiResponse,
  MessagesData,
  MessageThread,
  MessageThreadApiResponse,
  MessageThreadsApiResponse,
  MessageThreadsData,
  SendMessagePayload,
  UnreadCountsResponse
} from './types'

export const getMessageThreads = async (
  filters?: GetMessageThreadsFilters
): Promise<MessageThreadsData> => {
  const response = await axiosInstance.get<MessageThreadsApiResponse>(
    ENDPOINTS.MESSAGE_THREADS,
    {
      params: filters
    }
  )

  const rooms = response.data?.data?.rooms ?? []
  const pagination = response.data?.data?.pagination

  return {
    rooms: rooms,
    pagination
  }
}

export const getMessages = async (
  filters: GetMessagesFilters
): Promise<MessagesData> => {
  const { threadId, userId, page, limit } = filters

  const response = await axiosInstance.get<MessagesApiResponse>(
    ENDPOINTS.MESSAGES.replace(':threadId', threadId),
    {
      params: {
        userId,
        page,
        limit
      }
    }
  )

  return response.data.data
}
export const sendMessage = async (
  payload: SendMessagePayload & { userId: string }
): Promise<Message> => {
  const response = await axiosInstance.post<MessageApiResponse>(
    ENDPOINTS.MESSAGES.replace(':threadId', payload.threadId),
    { content: payload.content },
    {
      params: {
        userId: payload.userId
      },
      skipSuccessToast: true
    }
  )

  return response.data.data
}

export const createThread = async (
  payload: CreateThreadPayload
): Promise<MessageThread> => {
  const response = await axiosInstance.post<MessageThreadApiResponse>(
    ENDPOINTS.MESSAGE_THREADS,
    payload
  )

  return response.data.data
}

export const markThreadAsRead = async (
  threadId: string,
  userId: string
): Promise<void> => {
  await axiosInstance.patch(
    ENDPOINTS.MARK_THREAD_READ.replace(':threadId', threadId),
    null,
    {
      params: { userId },
      // Skip success toast for this API call
      skipSuccessToast: true
    }
  )
}

export const getChatRooms = async (
  filters: ChatRoomsFilters
): Promise<ChatRoomsApiResponse> => {
  const endpoint = ENDPOINTS.GET_MESSAGE_ROOMS.replace(
    ':id',
    filters.otherUserId ?? ''
  )

  const response = await axiosInstance.get<ChatRoomsApiResponse>(endpoint, {
    params: {
      userId: filters.userId,
      listingId: filters.listingId
    }
  })

  return response.data
}

export const getAllUnreadCounts = async (
  userId: string
): Promise<UnreadCountsResponse> => {
  const response = await axiosInstance.get<UnreadCountsResponse>(
    ENDPOINTS.GET_TOTAL_UNREAD_MESSAGES_COUNT,
    {
      params: { userId }
    }
  )

  return response.data
}
