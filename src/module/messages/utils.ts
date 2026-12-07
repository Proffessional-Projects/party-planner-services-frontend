import type { PresignDownloadRequest } from '../media/types'

import {
  type Message,
  MESSAGE_THREAD_STATUS,
  MESSAGE_THREAD_TYPE,
  type MessageThread,
  type MessageThreadsData,
  type MessageUser,
  type RoomUpdatedEventRoom
} from './types'

// Helper: Convert date to ISO string
export const toISOString = (date: string | Date): string =>
  typeof date === 'string' ? date : new Date(date).toISOString()

// Helper: Transform participant to MessageUser
export const transformParticipant = (participant: {
  _id: string
  name?: string
  email?: string
  avatar?: string | PresignDownloadRequest
}): MessageUser => ({
  _id: participant._id,
  name: participant.name || '',
  email: participant.email,
  phone: undefined,
  avatar: participant.avatar as PresignDownloadRequest | undefined
})

// Helper: Find sender from participants or create fallback
export const findSender = (
  senderId: string,
  participants: Array<{
    _id: string
    name?: string
    email?: string
    avatar?: string | PresignDownloadRequest
  }>
): MessageUser => {
  const participant = participants.find((p) => p._id === senderId)
  return participant
    ? transformParticipant(participant)
    : {
        _id: senderId,
        name: '',
        email: undefined,
        phone: undefined,
        avatar: undefined
      }
}

// Transform RoomUpdatedEventRoom to MessageThread format
export const transformRoomUpdatedEvent = (
  room: RoomUpdatedEventRoom
): MessageThread => {
  const participants = room.participants.map(transformParticipant)
  const lastMessage: Message | undefined = room.lastMessage
    ? {
        _id: room.lastMessage._id,
        senderId: findSender(room.lastMessage.senderId, room.participants),
        receiverId: '',
        content: room.lastMessage.content,
        createdAt: toISOString(room.lastMessage.createdAt),
        updatedAt: toISOString(room.lastMessage.updatedAt)
      }
    : undefined

  const lastActivityAt = room.lastMessageAt
    ? toISOString(room.lastMessageAt)
    : toISOString(room.updatedAt)

  return {
    _id: room._id,
    participantIds: participants.map((p) => p._id),
    participants,
    listingId: room.listingId
      ? {
          _id: room.listingId._id,
          title: room.listingId.title || '',
          listingType: room.listingId.listingType
        }
      : undefined,
    type: MESSAGE_THREAD_TYPE.INQUIRY,
    status: MESSAGE_THREAD_STATUS.ACTIVE,
    lastMessage,
    lastActivityAt,
    createdAt: toISOString(room.createdAt),
    updatedAt: toISOString(room.updatedAt),
    unreadCount: room.unreadCount ?? 0
  }
}

// Helper: Find room position in pages
export const findRoomPosition = (
  pages: MessageThreadsData[],
  roomId: string
): { pageIndex: number; roomIndex: number } | null => {
  for (let pageIdx = 0; pageIdx < pages.length; pageIdx++) {
    const roomIdx = pages[pageIdx].rooms.findIndex(
      (thread) => thread._id === roomId
    )
    if (roomIdx !== -1) {
      return { pageIndex: pageIdx, roomIndex: roomIdx }
    }
  }
  return null
}

// Helper: Update cache with room moved to top
export const updateCacheWithRoom = (
  oldData: { pages: MessageThreadsData[] },
  thread: MessageThread,
  position: { pageIndex: number; roomIndex: number } | null
): { pages: MessageThreadsData[] } => {
  const updatedPages = [...oldData.pages]

  // Remove room from its current position if found
  if (position) {
    const { pageIndex, roomIndex } = position
    const page = updatedPages[pageIndex]
    updatedPages[pageIndex] = {
      ...page,
      rooms: page.rooms.filter((_, idx) => idx !== roomIndex)
    }
  }

  // Ensure first page exists
  if (!updatedPages[0]) {
    updatedPages[0] = {
      rooms: [],
      pagination: position
        ? updatedPages[position.pageIndex]?.pagination
        : undefined
    }
  }

  // Remove duplicate from first page and add to top
  const firstPageRooms = updatedPages[0].rooms.filter(
    (t) => t._id !== thread._id
  )
  updatedPages[0] = {
    ...updatedPages[0],
    rooms: [thread, ...firstPageRooms]
  }

  return { ...oldData, pages: updatedPages }
}
