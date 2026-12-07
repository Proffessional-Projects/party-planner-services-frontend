import type { Pagination } from '../common/types'
import type { PresignDownloadRequest } from '../media/types'

export enum MESSAGE_THREAD_TYPE {
  BOOKING = 'booking',
  INQUIRY = 'inquiry'
}

export enum MESSAGE_THREAD_STATUS {
  ACTIVE = 'active',
  ARCHIVED = 'archived'
}

export interface MessageUser {
  _id: string
  name: string
  email?: string
  phone?: string
  avatar?: string | PresignDownloadRequest
}

export interface MessageListing {
  _id: string
  title: string
  listingType?: string
}

export interface Message {
  _id: string
  senderId: MessageUser
  receiverId: string
  content: string
  createdAt: string
  updatedAt: string
  readAt?: string
}

export interface MessageThread {
  _id: string
  participantIds: string[]
  participants: MessageUser[]
  listingId?: MessageListing
  type: MESSAGE_THREAD_TYPE
  status: MESSAGE_THREAD_STATUS
  lastMessage?: Message
  lastActivityAt: string
  createdAt: string
  updatedAt: string
  unreadCount?: number
}

export interface MessageThreadApiData {
  _id: string
  participants: MessageUser[]
  isDeleted: boolean
  createdAt: string
  updatedAt: string
  __v: number
  lastMessage?: Message
  lastMessageAt?: string
  type?: MESSAGE_THREAD_TYPE
  status?: MESSAGE_THREAD_STATUS
  listingId?: MessageListing
  participantIds?: string[]
  unreadCount?: number
}

export interface MessageThreadsData {
  rooms: MessageThread[]
  pagination?: Pagination
}

export interface MessagesData {
  messages: Message[]
  pagination?: Pagination
}

export interface GetMessageThreadsFilters {
  page?: number
  limit?: number
  search?: string
  type?: MESSAGE_THREAD_TYPE
  status?: MESSAGE_THREAD_STATUS
  userId?: string
}

export interface GetMessagesFilters {
  threadId: string
  page?: number
  limit?: number
  userId: string
}

export interface SendMessagePayload {
  threadId: string
  content: string
}

export interface CreateThreadPayload {
  receiverId: string
  listingId?: string
  type: MESSAGE_THREAD_TYPE
  initialMessage?: string
}

export interface MessageThreadsApiResponse {
  success: boolean
  data: {
    rooms: MessageThread[]
    pagination: Pagination
  }
}

export interface MessagesApiResponse {
  success: boolean
  data: MessagesData
}

export interface MessageThreadApiResponse {
  success: boolean
  data: MessageThread
}

export interface MessageApiResponse {
  success: boolean
  data: Message
}

// Chat rooms
export interface ChatRoom {
  _id: string
  participants: string[]
  lastMessage?: string | null
  lastMessageAt?: string | null
  isDeleted: boolean
  createdAt: string
  updatedAt: string
  __v: number
  id: string
}

export interface ChatRoomsFilters {
  otherUserId: string
  userId: string
  listingId: string
}

export interface ChatRoomsApiResponse {
  data: ChatRoom
  status: number
  message: string
}

export interface UnreadCountsResponse {
  data: {
    totalUnreadMessagesCount: number
  }
  status: number
  message: string
}

// Room Updated Event (from WebSocket)
export interface RoomUpdatedEventRoom {
  _id: string
  participants: Array<{
    _id: string
    name?: string
    email?: string
    avatar?: string
  }>
  listingId: {
    _id: string
    listingType?: string
    title?: string
    images?: string[]
    rate?: number
  } | null
  lastMessage: {
    _id: string
    roomId: string
    senderId: string
    content: string
    messageType: string
    readBy: string[]
    createdAt: Date | string
    updatedAt: Date | string
  } | null
  lastMessageAt: Date | string | null
  unreadCount: number
  createdAt: Date | string
  updatedAt: Date | string
}

export interface RoomUpdatedEvent {
  room: RoomUpdatedEventRoom
}
