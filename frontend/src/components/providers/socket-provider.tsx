'use client'

import { useState, useEffect, ReactNode } from 'react'
import { io, Socket } from 'socket.io-client'
import { SocketContext } from '@/hooks/use-socket'
import { useAuth } from '@/hooks/use-auth'
import { SocketEvents } from '@/types'
import { toast } from '@/hooks/use-toast'

interface SocketProviderProps {
  children: ReactNode
}

export function SocketProvider({ children }: SocketProviderProps) {
  const [socket, setSocket] = useState<Socket<SocketEvents> | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const { user } = useAuth()

  useEffect(() => {
    if (user) {
      const token = localStorage.getItem('token')
      
      if (token) {
        const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000'
        
        const newSocket = io(socketUrl, {
          auth: {
            token
          },
          transports: ['websocket', 'polling']
        })

        newSocket.on('connect', () => {
          console.log('Connected to server')
          setIsConnected(true)
        })

        newSocket.on('disconnect', () => {
          console.log('Disconnected from server')
          setIsConnected(false)
        })

        newSocket.on('connect_error', (error) => {
          console.error('Connection error:', error)
          setIsConnected(false)
          
          if (error.message.includes('Authentication error')) {
            toast({
              title: "Connection Error",
              description: "Authentication failed. Please log in again.",
              variant: "destructive",
            })
          }
        })

        // Global error handler
        newSocket.on('error', (data) => {
          console.error('Socket error:', data)
          toast({
            title: "Error",
            description: data.message || "An error occurred",
            variant: "destructive",
          })
        })

        setSocket(newSocket)

        return () => {
          newSocket.close()
        }
      }
    } else {
      // User logged out, disconnect socket
      if (socket) {
        socket.close()
        setSocket(null)
        setIsConnected(false)
      }
    }
  }, [user])

  const value = {
    socket,
    isConnected,
  }

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
}
