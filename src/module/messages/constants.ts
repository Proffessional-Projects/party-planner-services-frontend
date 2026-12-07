import strings from '@/locales/en.json'

import { MESSAGE_THREAD_STATUS, MESSAGE_THREAD_TYPE } from './types'

const { messages } = strings

export const MESSAGE_THREAD_TYPE_LABELS = {
  [MESSAGE_THREAD_TYPE.BOOKING]: messages.threadType.booking,
  [MESSAGE_THREAD_TYPE.INQUIRY]: messages.threadType.inquiry
}

export const MESSAGE_THREAD_STATUS_LABELS = {
  [MESSAGE_THREAD_STATUS.ACTIVE]: messages.status.active,
  [MESSAGE_THREAD_STATUS.ARCHIVED]: messages.status.archived
}

export enum MESSAGE_SOCKET_EVENT {
  MESSAGE_RECEIVED = 'socket:message-received',
  ROOM_UPDATED = 'socket:room-updated'
}
// Scroll constants
export const SCROLL_BOTTOM_THRESHOLD = 100
export const SCROLL_NEAR_TOP_THRESHOLD = 100
export const SCROLL_DEBOUNCE_TIMEOUT = 150
export const MESSAGE_LIMIT = 20

// Re-export enums for convenience
export { MESSAGE_THREAD_STATUS, MESSAGE_THREAD_TYPE } from './types'
