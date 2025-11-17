'use client'

import { createContext, useContext } from 'react'
import { Socket } from 'socket.io-client'
import { SocketEvents } from '@/types'

interface SocketContextType {
  socket: Socket<SocketEvents> | null
  isConnected: boolean
}

export const SocketContext = createContext<SocketContextType | undefined>(undefined)

export function useSocket() {
  const context = useContext(SocketContext)
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider')
  }
  return context
}
