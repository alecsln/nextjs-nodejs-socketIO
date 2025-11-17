'use client'

import { useState, useEffect } from 'react'
import { useSocket } from '@/hooks/use-socket'
import { friendsAPI, usersAPI } from '@/lib/api'
import { User, FriendRequest } from '@/types'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getAvatarUrl, formatLastSeen } from '@/lib/utils'
import { Search, UserPlus, Check, X, Users, Clock } from 'lucide-react'
import { toast } from '@/hooks/use-toast'

interface FriendsListProps {
  onClose: () => void
}

export function FriendsList({ onClose }: FriendsListProps) {
  const { socket } = useSocket()
  const [friends, setFriends] = useState<User[]>([])
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([])
  const [searchResults, setSearchResults] = useState<User[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSearching, setIsSearching] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (socket) {
      // Listen for friend request events
      socket.on('friend_request_received', (request) => {
        setFriendRequests(prev => [request, ...prev])
      })

      socket.on('friend_request_accepted', ({ friend }) => {
        setFriends(prev => [friend, ...prev])
        setFriendRequests(prev => prev.filter(req => req.sender.id !== friend.id))
      })

      socket.on('friend_request_rejected', ({ requestId }) => {
        setFriendRequests(prev => prev.filter(req => req.id !== requestId))
      })

      return () => {
        socket.off('friend_request_received')
        socket.off('friend_request_accepted')
        socket.off('friend_request_rejected')
      }
    }
  }, [socket])

  useEffect(() => {
    const searchUsers = async () => {
      if (searchQuery.trim().length >= 2) {
        setIsSearching(true)
        try {
          const { users } = await usersAPI.searchUsers(searchQuery.trim())
          setSearchResults(users)
        } catch (error) {
          console.error('Search failed:', error)
          toast({
            title: "Search Failed",
            description: "Failed to search users",
            variant: "destructive",
          })
        } finally {
          setIsSearching(false)
        }
      } else {
        setSearchResults([])
      }
    }

    const timeoutId = setTimeout(searchUsers, 300)
    return () => clearTimeout(timeoutId)
  }, [searchQuery])

  const loadData = async () => {
    try {
      const [friendsData, requestsData] = await Promise.all([
        friendsAPI.getFriends(),
        friendsAPI.getFriendRequests()
      ])
      
      setFriends(friendsData.friends)
      setFriendRequests(requestsData.friendRequests)
    } catch (error) {
      console.error('Failed to load friends data:', error)
      toast({
        title: "Error",
        description: "Failed to load friends data",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const sendFriendRequest = async (userId: string) => {
    try {
      if (socket) {
        socket.emit('send_friend_request', { receiverId: userId })
      } else {
        await friendsAPI.sendFriendRequest(userId)
      }
      
      // Update search results to show request sent
      setSearchResults(prev => 
        prev.map(user => 
          user.id === userId 
            ? { ...user, friendshipStatus: 'request_sent' }
            : user
        )
      )
      
      toast({
        title: "Friend Request Sent",
        description: "Your friend request has been sent",
      })
    } catch (error) {
      console.error('Failed to send friend request:', error)
      toast({
        title: "Error",
        description: "Failed to send friend request",
        variant: "destructive",
      })
    }
  }

  const respondToFriendRequest = async (requestId: string, action: 'accept' | 'reject') => {
    try {
      if (socket) {
        socket.emit('respond_friend_request', { requestId, action })
      } else {
        await friendsAPI.respondToFriendRequest(requestId, action)
      }
      
      const request = friendRequests.find(req => req.id === requestId)
      
      if (action === 'accept' && request) {
        setFriends(prev => [request.sender, ...prev])
        toast({
          title: "Friend Request Accepted",
          description: `You are now friends with ${request.sender.username}`,
        })
      } else {
        toast({
          title: "Friend Request Rejected",
          description: "Friend request has been rejected",
        })
      }
      
      setFriendRequests(prev => prev.filter(req => req.id !== requestId))
    } catch (error) {
      console.error('Failed to respond to friend request:', error)
      toast({
        title: "Error",
        description: "Failed to respond to friend request",
        variant: "destructive",
      })
    }
  }

  const removeFriend = async (friendId: string) => {
    try {
      await friendsAPI.removeFriend(friendId)
      setFriends(prev => prev.filter(friend => friend.id !== friendId))
      
      toast({
        title: "Friend Removed",
        description: "Friend has been removed from your list",
      })
    } catch (error) {
      console.error('Failed to remove friend:', error)
      toast({
        title: "Error",
        description: "Failed to remove friend",
        variant: "destructive",
      })
    }
  }

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
          <p className="text-sm text-muted-foreground">Loading friends...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <div className="p-6 border-b">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">Friends</h1>
          <Button variant="outline" onClick={onClose}>
            Back to Chat
          </Button>
        </div>
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search for users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-6 space-y-6">
          {/* Friend Requests */}
          {friendRequests.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Friend Requests
                  <Badge>{friendRequests.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {friendRequests.map((request) => (
                    <div key={request.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={getAvatarUrl(request.sender)} />
                          <AvatarFallback>
                            {request.sender.username[0].toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{request.sender.username}</p>
                          <p className="text-sm text-muted-foreground">
                            Sent you a friend request
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => respondToFriendRequest(request.id, 'accept')}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => respondToFriendRequest(request.id, 'reject')}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Search Results */}
          {searchQuery.trim().length >= 2 && (
            <Card>
              <CardHeader>
                <CardTitle>Search Results</CardTitle>
              </CardHeader>
              <CardContent>
                {isSearching ? (
                  <div className="text-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
                    <p className="text-sm text-muted-foreground">Searching...</p>
                  </div>
                ) : searchResults.length === 0 ? (
                  <p className="text-center text-muted-foreground py-4">
                    No users found
                  </p>
                ) : (
                  <div className="space-y-3">
                    {searchResults.map((user) => (
                      <div key={user.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage src={getAvatarUrl(user)} />
                            <AvatarFallback>
                              {user.username[0].toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{user.username}</p>
                            <p className="text-sm text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                        <div>
                          {user.friendshipStatus === 'friends' && (
                            <Badge variant="secondary">Friends</Badge>
                          )}
                          {user.friendshipStatus === 'request_sent' && (
                            <Badge variant="outline">Request Sent</Badge>
                          )}
                          {user.friendshipStatus === 'request_received' && (
                            <Badge variant="outline">Request Received</Badge>
                          )}
                          {user.friendshipStatus === 'none' && (
                            <Button
                              size="sm"
                              onClick={() => sendFriendRequest(user.id)}
                            >
                              <UserPlus className="h-4 w-4 mr-1" />
                              Add Friend
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Friends List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Your Friends
                <Badge>{friends.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {friends.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No friends yet</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Search for users above to add friends
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {friends.map((friend) => (
                    <div key={friend.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <Avatar>
                            <AvatarImage src={getAvatarUrl(friend)} />
                            <AvatarFallback>
                              {friend.username[0].toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          {friend.isOnline && (
                            <div className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 border-2 border-background rounded-full"></div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium">{friend.username}</p>
                          <p className="text-sm text-muted-foreground">
                            {friend.isOnline ? 'Online' : `Last seen ${formatLastSeen(friend.lastSeen)}`}
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => removeFriend(friend.id)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </ScrollArea>
    </div>
  )
}
