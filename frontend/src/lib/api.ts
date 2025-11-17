import axios, { AxiosResponse } from 'axios'
import { AuthResponse, User, Message, FriendRequest, Conversation, ApiResponse } from '@/types'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

// Create axios instance
const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  register: async (data: { email: string; username: string; password: string }): Promise<AuthResponse> => {
    const response: AxiosResponse<AuthResponse> = await api.post('/auth/register', data)
    return response.data
  },

  login: async (data: { email: string; password: string }): Promise<AuthResponse> => {
    const response: AxiosResponse<AuthResponse> = await api.post('/auth/login', data)
    return response.data
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout')
  },

  getProfile: async (): Promise<{ user: User }> => {
    const response: AxiosResponse<{ user: User }> = await api.get('/auth/profile')
    return response.data
  },
}

// Users API
export const usersAPI = {
  searchUsers: async (query: string): Promise<{ users: User[] }> => {
    const response: AxiosResponse<{ users: User[] }> = await api.get(`/users/search?query=${encodeURIComponent(query)}`)
    return response.data
  },

  updateProfile: async (data: { username?: string; avatar?: string }): Promise<{ user: User }> => {
    const response: AxiosResponse<{ user: User }> = await api.patch('/users/profile', data)
    return response.data
  },

  getUserById: async (userId: string): Promise<{ user: User }> => {
    const response: AxiosResponse<{ user: User }> = await api.get(`/users/${userId}`)
    return response.data
  },
}

// Friends API
export const friendsAPI = {
  sendFriendRequest: async (receiverId: string): Promise<{ friendRequest: FriendRequest }> => {
    const response: AxiosResponse<{ friendRequest: FriendRequest }> = await api.post('/friends/request', { receiverId })
    return response.data
  },

  respondToFriendRequest: async (requestId: string, action: 'accept' | 'reject'): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.patch(`/friends/request/${requestId}`, { action })
    return response.data
  },

  getFriendRequests: async (): Promise<{ friendRequests: FriendRequest[] }> => {
    const response: AxiosResponse<{ friendRequests: FriendRequest[] }> = await api.get('/friends/requests')
    return response.data
  },

  getFriends: async (): Promise<{ friends: User[] }> => {
    const response: AxiosResponse<{ friends: User[] }> = await api.get('/friends')
    return response.data
  },

  removeFriend: async (friendId: string): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.delete(`/friends/${friendId}`)
    return response.data
  },
}

// Messages API
export const messagesAPI = {
  sendMessage: async (data: { receiverId: string; content: string; type?: string }): Promise<{ data: Message }> => {
    const response: AxiosResponse<{ data: Message }> = await api.post('/messages', data)
    return response.data
  },

  getMessages: async (friendId: string, page: number = 1, limit: number = 50): Promise<{ messages: Message[]; pagination: any }> => {
    const response: AxiosResponse<{ messages: Message[]; pagination: any }> = await api.get(`/messages/${friendId}?page=${page}&limit=${limit}`)
    return response.data
  },

  getConversations: async (): Promise<{ conversations: Conversation[] }> => {
    const response: AxiosResponse<{ conversations: Conversation[] }> = await api.get('/messages/conversations')
    return response.data
  },

  markAsRead: async (friendId: string): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.patch(`/messages/${friendId}/read`)
    return response.data
  },
}

export default api
