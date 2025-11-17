'use client'

import { useState, useEffect, ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { AuthContext } from '@/hooks/use-auth'
import { authAPI } from '@/lib/api'
import { User } from '@/types'
import { toast } from '@/hooks/use-toast'

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // Check if user is logged in on mount
    const token = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')

    if (token && savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser)
        setUser(parsedUser)
        
        // Verify token is still valid
        authAPI.getProfile()
          .then(({ user: currentUser }) => {
            setUser(currentUser)
            localStorage.setItem('user', JSON.stringify(currentUser))
          })
          .catch(() => {
            // Token is invalid
            localStorage.removeItem('token')
            localStorage.removeItem('user')
            setUser(null)
          })
          .finally(() => {
            setIsLoading(false)
          })
      } catch (error) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        setUser(null)
        setIsLoading(false)
      }
    } else {
      setIsLoading(false)
    }
  }, [])

  const login = async (email: string, password: string) => {
    try {
      const response = await authAPI.login({ email, password })
      
      localStorage.setItem('token', response.token)
      localStorage.setItem('user', JSON.stringify(response.user))
      setUser(response.user)
      
      toast({
        title: "Welcome back!",
        description: `Logged in as ${response.user.username}`,
      })
      
      router.push('/chat')
    } catch (error: any) {
      const message = error.response?.data?.message || 'Login failed'
      toast({
        title: "Login Failed",
        description: message,
        variant: "destructive",
      })
      throw error
    }
  }

  const register = async (email: string, username: string, password: string) => {
    try {
      const response = await authAPI.register({ email, username, password })
      
      localStorage.setItem('token', response.token)
      localStorage.setItem('user', JSON.stringify(response.user))
      setUser(response.user)
      
      toast({
        title: "Welcome!",
        description: `Account created for ${response.user.username}`,
      })
      
      router.push('/chat')
    } catch (error: any) {
      const message = error.response?.data?.message || 'Registration failed'
      toast({
        title: "Registration Failed",
        description: message,
        variant: "destructive",
      })
      throw error
    }
  }

  const logout = async () => {
    try {
      await authAPI.logout()
    } catch (error) {
      // Continue with logout even if API call fails
      console.error('Logout API error:', error)
    } finally {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      setUser(null)
      
      toast({
        title: "Logged out",
        description: "You have been logged out successfully",
      })
      
      router.push('/login')
    }
  }

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser)
    localStorage.setItem('user', JSON.stringify(updatedUser))
  }

  const value = {
    user,
    isLoading,
    login,
    register,
    logout,
    updateUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
