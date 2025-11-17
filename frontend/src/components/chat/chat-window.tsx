'use client'

import { useState, useEffect, useRef } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { useSocket } from '@/hooks/use-socket'
import { messagesAPI } from '@/lib/api'
import { Message, User } from '@/types'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { MessageBubble } from './message-bubble'
import { MessageInput } from './message-input'
import { getAvatarUrl, formatLastSeen } from '@/lib/utils'
import { Phone, Video, MoreVertical } from 'lucide-react'
import { toast } from '@/hooks/use-toast'

interface ChatWindowProps {
  friend: User
}

export function ChatWindow({ friend }: ChatWindowProps) {
  const { user } = useAuth()
  const { socket } = useSocket()
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isTyping, setIsTyping] = useState(false)
  const [typingUser, setTypingUser] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    loadMessages()
    markAsRead()
  }, [friend.id])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    if (socket) {
      // Listen for new messages
      socket.on('new_message', (message) => {
        if (message.senderId === friend.id || message.receiverId === friend.id) {
          setMessages(prev => [...prev, message])
          
          // Mark as read if message is from current friend
          if (message.senderId === friend.id) {
            markAsRead()
          }
        }
      })

      // Listen for message sent confirmation
      socket.on('message_sent', (message) => {
        if (message.receiverId === friend.id) {
          setMessages(prev => [...prev, message])
        }
      })

      // Listen for typing indicators
      socket.on('user_typing', (data) => {
        if (data.userId === friend.id) {
          setIsTyping(true)
          setTypingUser(data.username)
        }
      })

      socket.on('user_stopped_typing', (data) => {
        if (data.userId === friend.id) {
          setIsTyping(false)
          setTypingUser(null)
        }
      })

      return () => {
        socket.off('new_message')
        socket.off('message_sent')
        socket.off('user_typing')
        socket.off('user_stopped_typing')
      }
    }
  }, [socket, friend.id])

  const loadMessages = async () => {
    try {
      setIsLoading(true)
      const { messages } = await messagesAPI.getMessages(friend.id)
      setMessages(messages)
    } catch (error) {
      console.error('Failed to load messages:', error)
      toast({
        title: "Error",
        description: "Failed to load messages",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const markAsRead = async () => {
    try {
      await messagesAPI.markAsRead(friend.id)
    } catch (error) {
      console.error('Failed to mark messages as read:', error)
    }
  }

  const sendMessage = (content: string) => {
    if (socket && content.trim()) {
      socket.emit('send_message', {
        receiverId: friend.id,
        content: content.trim(),
        type: 'TEXT'
      })
    }
  }

  const handleTypingStart = () => {
    if (socket) {
      socket.emit('typing_start', { receiverId: friend.id })
    }
  }

  const handleTypingStop = () => {
    if (socket) {
      socket.emit('typing_stop', { receiverId: friend.id })
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
          <p className="text-sm text-muted-foreground">Loading messages...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Chat Header */}
      <div className="p-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Avatar className="h-10 w-10">
                <AvatarImage src={getAvatarUrl(friend)} />
                <AvatarFallback>{friend.username[0].toUpperCase()}</AvatarFallback>
              </Avatar>
              {friend.isOnline && (
                <div className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 border-2 border-background rounded-full"></div>
              )}
            </div>
            <div>
              <h3 className="font-semibold">{friend.username}</h3>
              <p className="text-sm text-muted-foreground">
                {friend.isOnline ? 'Online' : `Last seen ${formatLastSeen(friend.lastSeen)}`}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon">
              <Phone className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon">
              <Video className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <Avatar className="h-16 w-16 mx-auto mb-4">
                <AvatarImage src={getAvatarUrl(friend)} />
                <AvatarFallback className="text-2xl">
                  {friend.username[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <h3 className="font-semibold mb-2">Start a conversation</h3>
              <p className="text-sm text-muted-foreground">
                Send a message to {friend.username} to get started
              </p>
            </div>
          ) : (
            messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                isOwn={message.senderId === user?.id}
              />
            ))
          )}
          
          {/* Typing indicator */}
          {isTyping && typingUser && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground animate-typing">
              <Avatar className="h-6 w-6">
                <AvatarImage src={getAvatarUrl(friend)} />
                <AvatarFallback className="text-xs">
                  {friend.username[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span>{typingUser} is typing...</span>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Message Input */}
      <div className="p-4 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <MessageInput
          onSendMessage={sendMessage}
          onTypingStart={handleTypingStart}
          onTypingStop={handleTypingStop}
          placeholder={`Message ${friend.username}...`}
        />
      </div>
    </div>
  )
}
