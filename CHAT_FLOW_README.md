# Chat Flow & Socket Connection Documentation

## Overview

This document describes the complete chat flow and socket connection implementation in the Party Glow application. The chat system uses Socket.IO for real-time messaging, React Query for data management, and a custom event system for component communication.

## Architecture

### Core Components

1. **SocketService** (`src/module/messages/socket.service.ts`)
   - Singleton service managing Socket.IO connection
   - Handles connection lifecycle, room management, and message sending
   - Converts Socket.IO events to custom window events

2. **useSocket Hook** (`src/module/messages/useSocket.ts`)
   - React hook for socket connection management
   - Auto-initializes connection when user is authenticated
   - Auto-joins/leaves rooms based on threadId

3. **ConversationView** (`src/module/messages/components/ConversationView.tsx`)
   - Main conversation display component
   - Integrates socket, messages fetching, and real-time updates

4. **MessageInput** (`src/module/messages/components/MessageInput.tsx`)
   - Message input component with send functionality
   - Handles message confirmation via socket events

5. **Custom Hooks** (`src/module/messages/hooks.ts`)
   - `useMessages`: Fetches and manages messages with pagination
   - `useMessageThreads`: Manages conversation threads list
   - `useRealtimeMessages`: Handles real-time message updates
   - `useConversationScroll`: Manages scroll behavior and auto-scroll

## Socket Connection Flow

### 1. Initialization

**Location**: `socket.service.ts` → `initialize()`

```typescript
initialize(userId: string) {
  if (this.socket?.connected) return

  const baseUrl = import.meta.env.VITE_BACKEND_URL!
  this.socket = io(`${baseUrl}chat`, {
    query: { userId: userId },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 1000,
    autoConnect: true
  })

  this.setupListeners()
}
```

**Flow**:

1. Checks if socket is already connected (prevents duplicate connections)
2. Creates Socket.IO connection to `${baseUrl}chat` endpoint
3. Passes `userId` as query parameter for authentication
4. Enables both websocket and polling transports
5. Configures automatic reconnection with 1 second delay
6. Sets up event listeners

### 2. Connection Lifecycle

**Events Handled**:

- `connect`: Socket successfully connected
- `disconnect`: Socket disconnected (with reason)
- `connect_error`: Connection error occurred
- `connected`: Server confirms connection (custom event with userId and socketId)
- `error`: General socket errors

**Event Conversion**:
All server events are converted to custom window events for decoupling:

- `connected` → `socket:connected`
- `room-joined` → `socket:room-joined`
- `message-received` → `socket:message-received`
- `messages-read` → `socket:messages-read`
- `error` → `socket:error`

### 3. Room Management

**Join Room**:

```typescript
joinRoom(roomId: string) {
  if (!this.socket?.connected) return false
  this.socket.emit('join-room', { roomId })
  return true
}
```

**Leave Room**:

```typescript
leaveRoom(threadId: string) {
  if (!this.socket?.connected) return false
  this.socket.emit('leave-room', threadId)
  return true
}
```

**Auto Room Management**:

- When `useSocket` hook receives a `threadId`, it automatically joins the room
- When component unmounts or `threadId` changes, it leaves the previous room
- Room joining only occurs when socket is connected

## Chat Flow

### 1. User Authentication & Socket Initialization

**Flow**:

1. User logs in → `useAuthStore` provides `token` and `user`
2. `useSocket` hook detects authentication
3. Calls `socketService.initialize(user._id)`
4. Socket connects to server
5. Server responds with `connected` event containing `userId` and `socketId`

**Code Path**:

```
MessagesPage → ConversationView → useSocket → socketService.initialize()
```

### 2. Thread Selection & Room Joining

**Flow**:

1. User selects a conversation thread from `MessageThreadList`
2. `MessagesPage` updates `selectedThread` state
3. `ConversationView` receives the thread
4. `useSocket(thread?._id)` hook detects threadId
5. Automatically calls `socketService.joinRoom(threadId)`
6. Server confirms with `room-joined` event

**Code Path**:

```
MessageThreadList → MessagesPage.handleThreadSelect()
→ ConversationView → useSocket(threadId) → socketService.joinRoom()
```

### 3. Loading Messages

**Flow**:

1. `ConversationView` calls `useMessages({ threadId, userId, limit: 20 })`
2. `useMessages` uses React Query's `useInfiniteQuery`
3. Fetches messages from API with pagination
4. Messages are sorted chronologically (oldest first)
5. Initial load scrolls to bottom automatically

**Pagination**:

- Uses infinite scroll pattern
- Loads 20 messages per page
- Detects when user scrolls near top → loads more messages
- Messages are stored in React Query cache

### 4. Sending Messages

**Flow**:

1. User types message in `MessageInput`
2. User presses Enter or clicks Send button
3. `handleSend()` is called
4. Validates message (not empty, socket connected)
5. Calls `sendMessage(text)` from `useSocket` hook
6. `socketService.sendMessage(threadId, content)` emits `send-message` event
7. Message is stored as `pendingMessageRef` (optimistic UI)
8. Input field shows loading state
9. Waits for server confirmation via `message-received` event
10. On confirmation, clears input and refreshes thread list
11. Fallback timeout (5 seconds) clears input if no confirmation

**Code Path**:

```
MessageInput.handleSend() → useSocket.sendMessage()
→ socketService.sendMessage() → socket.emit('send-message')
```

**Message Confirmation Logic**:

```typescript
// MessageInput listens for socket:message-received event
// Matches pending message by:
// 1. Content matches
// 2. Sender ID matches current user
// 3. Clears input and resets state
```

### 5. Receiving Real-Time Messages

**Flow**:

1. Server receives message from another user
2. Server broadcasts `message-received` event to room participants
3. `SocketService` receives event and dispatches `socket:message-received` window event
4. `useRealtimeMessages` hook listens for the event
5. Updates React Query cache with new message
6. Auto-scrolls to bottom if user is near bottom or sent own message
7. `MessageInput` also listens to confirm own messages

**Code Path**:

```
Server → socket.on('message-received') → window.dispatchEvent('socket:message-received')
→ useRealtimeMessages.handleMessageReceived() → queryClient.setQueryData()
```

**Cache Update Strategy**:

- New messages are prepended to the first page of messages
- Maintains chronological order
- Updates happen optimistically (no refetch needed)

### 6. Scroll Management

**Auto-Scroll Logic**:

- **Initial Load**: Scrolls to bottom automatically
- **New Messages**:
  - Auto-scrolls if user is near bottom (within 100px threshold)
  - Auto-scrolls if message is from current user
  - Doesn't scroll if user scrolled up to read older messages
- **User Scroll Detection**:
  - Tracks scroll position
  - Sets `shouldAutoScrollRef` flag based on proximity to bottom
  - Debounces scroll events (150ms)

**Infinite Scroll**:

- Detects when user scrolls near top (within 100px)
- Automatically loads more messages if available
- Shows loading indicator while fetching

### 7. Read Receipts

**Flow**:

1. User opens a conversation thread
2. `MessagesPage.handleThreadSelect()` is called
3. Updates local state to set `unreadCount: 0`
4. Calls `markAsRead(threadId, userId)` if thread has unread messages
5. `socketService.markAsRead()` emits `mark-as-read` event
6. Server updates read status and broadcasts `messages-read` event
7. Other participants receive read receipt updates

**Code Path**:

```
MessagesPage.handleThreadSelect() → markAsRead()
→ socketService.markAsRead() → socket.emit('mark-as-read')
```

## Event Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    Socket Connection                        │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  Client                    Server                            │
│    │                          │                               │
│    │─── initialize(userId) ──>│                               │
│    │                          │                               │
│    │<── connected ────────────│                               │
│    │                          │                               │
│    │─── join-room(threadId) ─>│                               │
│    │                          │                               │
│    │<── room-joined ──────────│                               │
│    │                          │                               │
│    │─── send-message ────────>│                               │
│    │                          │                               │
│    │<── message-received ────│ (broadcast to all in room)    │
│    │                          │                               │
│    │─── mark-as-read ────────>│                               │
│    │                          │                               │
│    │<── messages-read ────────│ (broadcast to all in room)    │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

## Component Communication

### Window Events System

The application uses a custom window event system to decouple Socket.IO events from React components:

**Events**:

- `socket:connected` - Socket connection established
- `socket:room-joined` - Successfully joined a room
- `socket:message-received` - New message received
- `socket:messages-read` - Messages marked as read
- `socket:error` - Socket error occurred

**Benefits**:

- Components can listen to events without direct socket reference
- Easier testing and mocking
- Decoupled architecture

### React Query Integration

**Query Keys**:

- Threads: `[MESSAGES, 'threads', { limit, userId }]`
- Messages: `[MESSAGES, 'conversation', threadId, { userId, limit }]`

**Cache Management**:

- Threads cache: 1 minute stale time, 5 minutes garbage collection
- Messages cache: 30 seconds stale time, 5 minutes garbage collection
- Real-time updates modify cache directly (no refetch)
- Thread list invalidated when new message sent

## Key Features

### 1. Optimistic UI Updates

- Messages appear immediately when sent
- Input clears only after server confirmation
- Fallback timeout ensures UI doesn't get stuck

### 2. Connection Resilience

- Automatic reconnection on disconnect
- Connection status polling (1 second interval)
- Graceful error handling

### 3. Smart Scroll Behavior

- Auto-scrolls on new messages (if user is at bottom)
- Preserves scroll position when user is reading older messages
- Smooth scrolling for better UX

### 4. Pagination

- Infinite scroll for messages
- Efficient loading (only when needed)
- Maintains scroll position during load

### 5. Real-Time Synchronization

- Instant message delivery
- Read receipts
- Thread list updates automatically

## File Structure

```
src/module/messages/
├── socket.service.ts          # Socket.IO service singleton
├── useSocket.ts                # React hook for socket connection
├── hooks.ts                    # Custom hooks (useMessages, useRealtimeMessages, etc.)
├── constants.ts                # Constants and enums
├── types.ts                    # TypeScript types and interfaces
├── services.ts                 # API service functions
├── components/
│   ├── ConversationView.tsx    # Main conversation component
│   ├── MessageInput.tsx        # Message input component
│   ├── MessageBubble.tsx       # Individual message display
│   └── MessageThreadList.tsx   # Thread list component
└── ...

src/pages/
└── MessagesPage.tsx            # Main messages page
```

## Configuration

### Environment Variables

- `VITE_BACKEND_URL`: Backend API base URL (used for socket connection)

### Constants

- `MESSAGE_LIMIT`: 20 messages per page
- `SCROLL_BOTTOM_THRESHOLD`: 100px (distance from bottom to trigger auto-scroll)
- `SCROLL_NEAR_TOP_THRESHOLD`: 100px (distance from top to trigger load more)
- `SCROLL_DEBOUNCE_TIMEOUT`: 150ms (scroll event debounce)

## Error Handling

### Connection Errors

- `connect_error`: Logged to console, custom event dispatched
- Connection status checked every second
- Automatic reconnection attempts

### Message Send Failures

- Validates socket connection before sending
- Shows alert if not connected
- Timeout fallback (5 seconds) ensures UI doesn't hang

### API Errors

- React Query handles API errors automatically
- Error states displayed in UI
- Retry mechanisms built into React Query

## Best Practices

1. **Single Socket Instance**: SocketService is a singleton, preventing multiple connections
2. **Event Cleanup**: All event listeners are properly cleaned up in useEffect return functions
3. **Optimistic Updates**: UI updates immediately, confirmed by server events
4. **Cache Management**: React Query cache is updated directly for real-time messages
5. **Type Safety**: Full TypeScript coverage for all socket events and data structures

## Future Enhancements

Potential improvements:

- Typing indicators
- Message delivery status (sent, delivered, read)
- File/image attachments
- Message reactions
- Message editing/deletion
- Push notifications integration
- Offline message queue
- Message search functionality
