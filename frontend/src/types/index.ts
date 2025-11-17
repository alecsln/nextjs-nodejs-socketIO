export interface User {
  id: string
  email: string
  username: string
  avatar?: string
  isOnline: boolean
  lastSeen: string
  createdAt: string
  friendshipStatus?: 'none' | 'friends' | 'request_sent' | 'request_received'
}

export interface Message {
  id: string
  content: string
  senderId: string
  receiverId: string
  type: 'TEXT' | 'IMAGE' | 'FILE'
  isRead: boolean
  createdAt: string
  updatedAt: string
  sender: {
    id: string
    username: string
    avatar?: string
  }
}

export interface FriendRequest {
  id: string
  senderId: string
  receiverId: string
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED'
  createdAt: string
  updatedAt: string
  sender: {
    id: string
    username: string
    avatar?: string
  }
  receiver?: {
    id: string
    username: string
    avatar?: string
  }
}

export interface Conversation {
  friend: User
  lastMessage?: Message
  unreadCount: number
}

export interface AuthResponse {
  message: string
  user: User
  token: string
}

export interface ApiResponse<T = any> {
  message?: string
  error?: string
  data?: T
  [key: string]: any
}

export interface SocketEvents {
  // Outgoing events
  send_message: (data: { receiverId: string; content: string; type?: string }) => void
  send_friend_request: (data: { receiverId: string }) => void
  respond_friend_request: (data: { requestId: string; action: 'accept' | 'reject' }) => void
  typing_start: (data: { receiverId: string }) => void
  typing_stop: (data: { receiverId: string }) => void

  // Incoming events
  new_message: (message: Message) => void
  message_sent: (message: Message) => void
  friend_request_received: (request: FriendRequest) => void
  friend_request_sent: (request: FriendRequest) => void
  friend_request_accepted: (data: { requestId: string; friend: User }) => void
  friend_request_rejected: (data: { requestId: string }) => void
  friend_request_response_sent: (data: { requestId: string; action: string; friend?: User }) => void
  friend_presence_changed: (data: { userId: string; isOnline: boolean; timestamp: string }) => void
  user_typing: (data: { userId: string; username: string }) => void
  user_stopped_typing: (data: { userId: string }) => void
  error: (data: { message: string }) => void
}
