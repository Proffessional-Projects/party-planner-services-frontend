import { useCallback, useEffect, useMemo, useRef } from 'react'

import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient
} from '@tanstack/react-query'

import { useAuthStore } from '../auth/store'

import {
  MESSAGE_LIMIT,
  MESSAGE_SOCKET_EVENT,
  SCROLL_BOTTOM_THRESHOLD,
  SCROLL_DEBOUNCE_TIMEOUT,
  SCROLL_NEAR_TOP_THRESHOLD
} from './constants'
import {
  getAllUnreadCounts,
  getChatRooms,
  getMessages,
  getMessageThreads,
  markThreadAsRead,
  sendMessage as sendMessageApi
} from './services'
import {
  type ChatRoomsApiResponse,
  type ChatRoomsFilters,
  type GetMessagesFilters,
  type GetMessageThreadsFilters,
  type Message,
  MESSAGE_THREAD_STATUS,
  MESSAGE_THREAD_TYPE,
  type MessagesData,
  type MessageThread,
  type MessageThreadApiData,
  type MessageThreadsData,
  type RoomUpdatedEvent
} from './types'
import {
  findRoomPosition,
  transformRoomUpdatedEvent,
  updateCacheWithRoom
} from './utils'

const transformThread = (thread: MessageThreadApiData): MessageThread => {
  const type =
    thread.type && Object.values(MESSAGE_THREAD_TYPE).includes(thread.type)
      ? thread.type
      : MESSAGE_THREAD_TYPE.INQUIRY

  const status =
    thread.status &&
    Object.values(MESSAGE_THREAD_STATUS).includes(thread.status)
      ? thread.status
      : MESSAGE_THREAD_STATUS.ACTIVE

  return {
    ...thread,
    lastActivityAt: thread.lastMessageAt || thread.updatedAt,
    type,
    status,
    participantIds:
      thread.participantIds || thread.participants.map((p) => p._id),
    unreadCount: thread.unreadCount ?? 0
  }
}

const createThreadQueryKey = (params?: GetMessageThreadsFilters) => [
  REACT_QUERY_KEYS.MESSAGES,
  'threads',
  {
    limit: params?.limit,
    userId: params?.userId,
    search: params?.search
  }
]

const createMessagesQueryKey = (
  threadId: string,
  userId?: string,
  limit?: number
) => [REACT_QUERY_KEYS.MESSAGES, 'conversation', threadId, { userId, limit }]

const isThreadQueryKey = (
  queryKey: readonly unknown[]
): queryKey is readonly [
  string,
  string,
  {
    limit?: number
    userId?: string
    search?: string
  }
] => {
  return (
    Array.isArray(queryKey) &&
    queryKey.length >= 3 &&
    queryKey[0] === REACT_QUERY_KEYS.MESSAGES &&
    queryKey[1] === 'threads' &&
    typeof queryKey[2] === 'object' &&
    queryKey[2] !== null &&
    ('userId' in queryKey[2] ||
      'limit' in queryKey[2] ||
      'search' in queryKey[2])
  )
}

const isMessageThreadApiData = (
  room: MessageThread | MessageThreadApiData
): room is MessageThreadApiData => {
  return 'isDeleted' in room || '__v' in room || !('lastActivityAt' in room)
}

export const useMessageThreads = (params?: GetMessageThreadsFilters) => {
  const queryClient = useQueryClient()
  const baseQueryKey = createThreadQueryKey(params)

  const query = useInfiniteQuery<MessageThreadsData, Error>({
    queryKey: baseQueryKey,
    queryFn: async ({ pageParam = 1 }) => {
      const filters: GetMessageThreadsFilters = {
        ...(params ?? {}),
        page: Number(pageParam)
      }
      const result = await getMessageThreads(filters)

      // Transform API data to app format
      // Note: Service types rooms as MessageThread[], but API returns MessageThreadApiData[]
      const transformedRooms = result.rooms.map((room) => {
        if (isMessageThreadApiData(room)) {
          return transformThread(room)
        }
        return room
      })

      return {
        ...result,
        rooms: transformedRooms
      }
    },
    getNextPageParam: (lastPage) => {
      const { pagination } = lastPage
      if (!pagination) return undefined
      return pagination.hasNextPage
        ? (pagination.currentPage ?? 1) + 1
        : undefined
    },
    staleTime: 1000 * 60,
    gcTime: 1000 * 60 * 5, // renamed from cacheTime in v5
    initialPageParam: 1
  })

  const threads = useMemo(
    () => query.data?.pages.flatMap((p) => p.rooms) ?? [],
    [query.data]
  )

  const pagination = useMemo(() => {
    const lastPage = query.data?.pages[query.data.pages.length - 1]
    return lastPage?.pagination
  }, [query.data])

  const loadMore = useCallback(() => {
    if (query.hasNextPage && !query.isFetchingNextPage) {
      query.fetchNextPage()
    }
  }, [query])

  const refreshThreads = useCallback(
    () => queryClient.invalidateQueries({ queryKey: baseQueryKey }),
    [queryClient, baseQueryKey]
  )

  const markAsRead = useCallback(
    async (threadId: string, userId: string) => {
      const threadQueryKeyPrefix: readonly [string, string] = [
        REACT_QUERY_KEYS.MESSAGES,
        'threads'
      ]

      queryClient.setQueriesData<{ pages: MessageThreadsData[] }>(
        {
          predicate: (query) => {
            const { queryKey } = query
            if (!isThreadQueryKey(queryKey)) {
              return false
            }
            return queryKey[2]?.userId === userId
          }
        },
        (oldData) => {
          if (!oldData) return oldData

          const updatedPages = oldData.pages.map((page) => {
            const updatedRooms = page.rooms.map((thread) =>
              thread._id === threadId ? { ...thread, unreadCount: 0 } : thread
            )
            return { ...page, rooms: updatedRooms }
          })

          return { ...oldData, pages: updatedPages }
        }
      )

      try {
        await markThreadAsRead(threadId, userId)
        queryClient.invalidateQueries({
          queryKey: [
            REACT_QUERY_KEYS.UNREAD_MESSAGES_COUNT,
            REACT_QUERY_KEYS.MESSAGES
          ]
        })
      } catch {
        queryClient.invalidateQueries({
          queryKey: threadQueryKeyPrefix
        })
      }
    },
    [queryClient]
  )
  // Listen for room-updated events and update the cache
  useEffect(() => {
    const handleRoomUpdated = (event: CustomEvent<RoomUpdatedEvent>) => {
      const transformedThread = transformRoomUpdatedEvent(event.detail.room)

      queryClient.setQueriesData<{ pages: MessageThreadsData[] }>(
        {
          predicate: (query) => {
            const { queryKey } = query
            if (!isThreadQueryKey(queryKey)) return false
            return params?.userId ? queryKey[2]?.userId === params.userId : true
          }
        },
        (oldData) => {
          if (!oldData) return oldData
          const position = findRoomPosition(
            oldData.pages,
            transformedThread._id
          )
          return updateCacheWithRoom(oldData, transformedThread, position)
        }
      )

      // Invalidate and refetch unread message count when room is updated
      queryClient.invalidateQueries({
        queryKey: [
          REACT_QUERY_KEYS.UNREAD_MESSAGES_COUNT,
          REACT_QUERY_KEYS.MESSAGES
        ]
      })
      // Force immediate refetch to update UI
      queryClient.refetchQueries({
        queryKey: [
          REACT_QUERY_KEYS.UNREAD_MESSAGES_COUNT,
          REACT_QUERY_KEYS.MESSAGES
        ]
      })
    }

    window.addEventListener(
      MESSAGE_SOCKET_EVENT.ROOM_UPDATED,
      handleRoomUpdated as EventListener
    )

    return () => {
      window.removeEventListener(
        MESSAGE_SOCKET_EVENT.ROOM_UPDATED,
        handleRoomUpdated as EventListener
      )
    }
  }, [queryClient, params?.userId])

  return {
    threads,
    pagination,
    loadMore,
    refreshThreads,
    markAsRead,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    isFetchingNextPage: query.isFetchingNextPage,
    hasNextPage: query.hasNextPage,
    fetchNextPage: query.fetchNextPage,
    refetch: query.refetch
  }
}

type UseMessagesParams = GetMessagesFilters

export const useMessages = (params: UseMessagesParams) => {
  const queryClient = useQueryClient()
  const baseQueryKey = createMessagesQueryKey(
    params.threadId,
    params.userId,
    params.limit
  )

  const query = useInfiniteQuery<MessagesData, Error>({
    queryKey: baseQueryKey,
    queryFn: async ({ pageParam = 1 }) => {
      const filters: GetMessagesFilters = {
        threadId: params.threadId,
        userId: params.userId,
        page: Number(pageParam),
        limit: params.limit || MESSAGE_LIMIT
      }
      return getMessages(filters)
    },
    getNextPageParam: (lastPage) => {
      const { pagination } = lastPage
      if (!pagination) return undefined
      return pagination.hasNextPage
        ? (pagination.currentPage ?? 1) + 1
        : undefined
    },
    staleTime: 1000 * 30, // 30 seconds
    gcTime: 1000 * 60 * 5, // 5 minutes
    initialPageParam: 1,
    enabled: !!params.threadId && !!params.userId
  })

  const messages = useMemo(() => {
    if (!query.data?.pages) return []
    // Flatten all pages and sort by createdAt to ensure chronological order
    // Oldest messages first (top), newest messages last (bottom)
    const allMessages = query.data.pages.flatMap((p) => p.messages)
    return allMessages.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime()
      const dateB = new Date(b.createdAt).getTime()
      return dateA - dateB // Ascending order (oldest first)
    })
  }, [query.data])

  const pagination = useMemo(() => {
    const lastPage = query.data?.pages[query.data.pages.length - 1]
    return lastPage?.pagination
  }, [query.data])

  const loadMore = useCallback(() => {
    if (query.hasNextPage && !query.isFetchingNextPage) {
      query.fetchNextPage()
    }
  }, [query])

  const refreshMessages = useCallback(() => {
    // Invalidate thread list queries (all variations)
    queryClient.invalidateQueries({
      queryKey: [REACT_QUERY_KEYS.MESSAGES, 'threads']
    })
    // Invalidate current thread's messages
    queryClient.invalidateQueries({ queryKey: baseQueryKey })
  }, [queryClient, baseQueryKey])

  return {
    messages,
    pagination,
    loadMore,
    refreshMessages,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    isFetchingNextPage: query.isFetchingNextPage,
    hasNextPage: query.hasNextPage,
    fetchNextPage: query.fetchNextPage,
    refetch: query.refetch
  }
}

export const useConversationScroll = (
  messages: Message[],
  hasNextPage: boolean,
  isFetchingNextPage: boolean,
  loadMore: () => void,
  threadId?: string
) => {
  const scrollRef = useRef<HTMLDivElement>(null)
  const shouldAutoScrollRef = useRef(true)
  const lastMessageCountRef = useRef(0)

  const isNearBottom = useCallback(() => {
    const container = scrollRef.current
    if (!container) return true

    const { scrollTop, scrollHeight, clientHeight } = container
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight
    return distanceFromBottom <= SCROLL_BOTTOM_THRESHOLD
  }, [])

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const container = scrollRef.current
    if (!container) return

    requestAnimationFrame(() => {
      container.scrollTo({
        top: container.scrollHeight,
        behavior
      })
    })
  }, [])

  // Auto-scroll on initial load and when messages change
  useEffect(() => {
    if (!scrollRef.current || messages.length === 0) return

    const isInitialLoad = lastMessageCountRef.current === 0
    lastMessageCountRef.current = messages.length

    if (isInitialLoad || shouldAutoScrollRef.current) {
      const rafCount = isInitialLoad ? 2 : 1
      let rafIterations = 0

      const scroll = () => {
        rafIterations++
        if (rafIterations < rafCount) {
          requestAnimationFrame(scroll)
        } else {
          scrollToBottom(isInitialLoad ? 'auto' : 'smooth')
          if (isInitialLoad) {
            shouldAutoScrollRef.current = true
          }
        }
      }

      requestAnimationFrame(scroll)
    }
  }, [messages, scrollToBottom])

  // Track user scroll behavior
  useEffect(() => {
    const scrollContainer = scrollRef.current
    if (!scrollContainer) return

    let scrollTimeout: ReturnType<typeof setTimeout>

    const handleScroll = () => {
      clearTimeout(scrollTimeout)

      if (!isNearBottom()) {
        shouldAutoScrollRef.current = false
      } else {
        shouldAutoScrollRef.current = true
      }

      scrollTimeout = setTimeout(() => {
        // Reset after user stops scrolling
      }, SCROLL_DEBOUNCE_TIMEOUT)

      const { scrollTop } = scrollContainer
      const isNearTop = scrollTop < SCROLL_NEAR_TOP_THRESHOLD

      if (isNearTop && hasNextPage && !isFetchingNextPage) {
        loadMore()
      }
    }

    scrollContainer.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      scrollContainer.removeEventListener('scroll', handleScroll)
      clearTimeout(scrollTimeout)
    }
  }, [hasNextPage, isFetchingNextPage, loadMore, isNearBottom])

  // Reset scroll state when thread changes
  useEffect(() => {
    if (threadId) {
      shouldAutoScrollRef.current = true
      lastMessageCountRef.current = 0
      requestAnimationFrame(() => {
        scrollToBottom('auto')
      })
    }
  }, [threadId, scrollToBottom])

  return {
    scrollRef,
    scrollToBottom,
    isNearBottom,
    shouldAutoScrollRef
  }
}

export const useChatRooms = (filters: ChatRoomsFilters) => {
  const { data, isLoading } = useQuery<ChatRoomsApiResponse>({
    queryKey: [REACT_QUERY_KEYS.MESSAGE_ROOMS, filters],
    queryFn: async () => {
      const data = await getChatRooms(filters)
      return data
    },
    enabled: !!filters.userId && !!filters.otherUserId && !!filters.listingId
  })
  return {
    data,
    isLoading
  }
}

export const useUnreadMessagesCount = () => {
  const { user } = useAuthStore()
  const { data, isLoading, refetch } = useQuery({
    queryKey: [
      REACT_QUERY_KEYS.UNREAD_MESSAGES_COUNT,
      REACT_QUERY_KEYS.MESSAGES
    ],
    queryFn: async () => {
      const result = await getAllUnreadCounts(user?._id ?? '')
      return result
    },
    enabled: !!user?._id
  })

  const unreadCount = data?.data?.totalUnreadMessagesCount ?? 0

  return {
    data,
    isLoading,
    refetch,
    unreadCount
  }
}

export const useSendMessage = (threadId: string) => {
  const queryClient = useQueryClient()
  const { user } = useAuthStore()

  const { mutate: sendMessage, isPending } = useMutation({
    mutationFn: async (content: string) => {
      if (!user?._id) {
        throw new Error('User ID is required to send a message')
      }
      return sendMessageApi({ threadId, content, userId: user._id })
    },
    onSuccess: () => {
      // Invalidate threads query to refresh the thread list
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.MESSAGES, REACT_QUERY_KEYS.THREADS]
      })
    }
  })

  return {
    sendMessage,
    isPending
  }
}
