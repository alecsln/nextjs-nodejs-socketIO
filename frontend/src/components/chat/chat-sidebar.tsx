'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { useSocket } from '@/hooks/use-socket'
import { friendsAPI, messagesAPI } from '@/lib/api'
import { Conversation, FriendRequest, User } from '@/types'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { getAvatarUrl, formatMessageTime, truncateMessage } from '@/lib/utils'
import { MessageCircle, Users, Bell, Settings, LogOut, Plus } from 'lucide-react'
import { toast } from '@/hooks/use-toast'

interface ChatSidebarProps {
  selectedFriend: User | null
  onFriendSelect: (friend: User) => void
  onShowFriends: () => void
}

export function ChatSidebar({ selectedFriend, onFriendSelect, onShowFriends }: ChatSidebarProps) {
  const { user, logout } = useAuth()
  const { socket } = useSocket()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (socket) {
      // Listen for new messages
      socket.on('new_message', (message) => {
        setConversations(prev => 
          prev.map(conv => {
            if (conv.friend.id === message.senderId) {
              return {
                ...conv,
                lastMessage: message,
                unreadCount: selectedFriend?.id === message.senderId ? 0 : conv.unreadCount + 1
              }
            }
            return conv
          })
        )
      })

      // Listen for friend requests
      socket.on('friend_request_received', (request) => {
        setFriendRequests(prev => [request, ...prev])
        toast({
          title: "New Friend Request",
          description: `${request.sender.username} sent you a friend request`,
        })
      })

      // Listen for accepted friend requests
      socket.on('friend_request_accepted', ({ friend }) => {
        // Add new conversation
        setConversations(prev => [{
          friend,
          lastMessage: undefined,
          unreadCount: 0
        }, ...prev])
        
        toast({
          title: "Friend Request Accepted",
          description: `${friend.username} accepted your friend request`,
        })
      })

      return () => {
        socket.off('new_message')
        socket.off('friend_request_received')
        socket.off('friend_request_accepted')
      }
    }
  }, [socket, selectedFriend])

  const loadData = async () => {
    try {
      const [conversationsData, requestsData] = await Promise.all([
        messagesAPI.getConversations(),
        friendsAPI.getFriendRequests()
      ])
      
      setConversations(conversationsData.conversations)
      setFriendRequests(requestsData.friendRequests)
    } catch (error) {
      console.error('Failed to load sidebar data:', error)
      toast({
        title: "Error",
        description: "Failed to load conversations",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  if (isLoading) {
    return (
      <div className="w-80 border-r bg-muted/50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-80 border-r bg-muted/50 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={getAvatarUrl(user!)} />
              <AvatarFallback>{user?.username[0].toUpperCase()}</AvatarFallback>
            </Avatar>
            <div>
              <h2 className="font-semibold">{user?.username}</h2>
              <p className="text-xs text-muted-foreground">Online</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onShowFriends}
            className="flex-1"
          >
            <Users className="h-4 w-4 mr-2" />
            Friends
          </Button>
          {friendRequests.length > 0 && (
            <Button variant="outline" size="sm" className="relative">
              <Bell className="h-4 w-4" />
              <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 text-xs">
                {friendRequests.length}
              </Badge>
            </Button>
          )}
        </div>
      </div>

      {/* Conversations */}
      <ScrollArea className="flex-1">
        <div className="p-2">
          <div className="flex items-center justify-between px-2 py-1 mb-2">
            <h3 className="text-sm font-medium text-muted-foreground">Messages</h3>
            <MessageCircle className="h-4 w-4 text-muted-foreground" />
          </div>
          
          {conversations.length === 0 ? (
            <div className="text-center py-8">
              <MessageCircle className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No conversations yet</p>
              <p className="text-xs text-muted-foreground mt-1">
                Add friends to start chatting
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {conversations.map((conversation) => (
                <div
                  key={conversation.friend.id}
                  className={`sidebar-item ${
                    selectedFriend?.id === conversation.friend.id ? 'active' : ''
                  }`}
                  onClick={() => onFriendSelect(conversation.friend)}
                >
                  <div className="relative">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={getAvatarUrl(conversation.friend)} />
                      <AvatarFallback>
                        {conversation.friend.username[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    {conversation.friend.isOnline && (
                      <div className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 border-2 border-background rounded-full"></div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-medium truncate">
                        {conversation.friend.username}
                      </p>
                      {conversation.lastMessage && (
                        <span className="text-xs text-muted-foreground">
                          {formatMessageTime(conversation.lastMessage.createdAt)}
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-muted-foreground truncate">
                        {conversation.lastMessage
                          ? truncateMessage(conversation.lastMessage.content, 30)
                          : 'No messages yet'
                        }
                      </p>
                      {conversation.unreadCount > 0 && (
                        <Badge className="h-5 w-5 p-0 text-xs">
                          {conversation.unreadCount}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
