'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/use-auth'
import { User } from '@/types'
import { ChatSidebar } from '@/components/chat/chat-sidebar'
import { ChatWindow } from '@/components/chat/chat-window'
import { FriendsList } from '@/components/friends/friends-list'
import { ThemeToggle } from '@/components/theme-toggle'
import { MessageCircle, Users } from 'lucide-react'

export default function ChatPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [selectedFriend, setSelectedFriend] = useState<User | null>(null)
  const [showFriends, setShowFriends] = useState(false)

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login')
    }
  }, [user, isLoading, router])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="h-screen flex bg-background">
      {/* Sidebar */}
      <ChatSidebar
        selectedFriend={selectedFriend}
        onFriendSelect={(friend) => {
          setSelectedFriend(friend)
          setShowFriends(false)
        }}
        onShowFriends={() => setShowFriends(true)}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Theme Toggle */}
        <div className="absolute top-4 right-4 z-10">
          <ThemeToggle />
        </div>

        {showFriends ? (
          <FriendsList onClose={() => setShowFriends(false)} />
        ) : selectedFriend ? (
          <ChatWindow friend={selectedFriend} />
        ) : (
          <div className="flex-1 flex items-center justify-center bg-muted/20">
            <div className="text-center max-w-md mx-auto p-8">
              <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <MessageCircle className="w-12 h-12 text-primary" />
              </div>
              
              <h2 className="text-2xl font-semibold mb-4">Welcome to Chat</h2>
              <p className="text-muted-foreground mb-6">
                Select a conversation from the sidebar to start chatting, or add new friends to expand your network.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={() => setShowFriends(true)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
                >
                  <Users className="w-4 h-4" />
                  Manage Friends
                </button>
              </div>
              
              <div className="mt-8 text-sm text-muted-foreground">
                <p>💡 <strong>Tips:</strong></p>
                <ul className="mt-2 space-y-1 text-left">
                  <li>• Search for users by username or email</li>
                  <li>• Send friend requests to start chatting</li>
                  <li>• Real-time messaging with typing indicators</li>
                  <li>• See when your friends are online</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
