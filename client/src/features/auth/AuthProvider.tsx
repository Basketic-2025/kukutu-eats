import { createContext, useContext, useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { User } from '@kukuku/types'

import { apiClient, setAccessToken } from '../../api/client'

export type AuthUser = Pick<User, 'id' | 'email' | 'name' | 'role'>

interface AuthContextValue {
  user: AuthUser | null
  isLoading: boolean
  login: (input: { email: string; password: string }) => Promise<void>
  signup: (input: { email: string; password: string; name: string }) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = useQueryClient()

  const meQuery = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      const response = await apiClient.get<{ user: AuthUser }>('/auth/me')
      return response.data.user
    },
    retry: false
  })

  const loginMutation = useMutation({
    mutationFn: async (payload: { email: string; password: string }) => {
      const response = await apiClient.post<{ user: AuthUser; accessToken: string }>('/auth/login', payload)
      return response.data
    },
    onSuccess: (data) => {
      setAccessToken(data.accessToken)
      queryClient.setQueryData(['auth', 'me'], data.user)
    }
  })

  const signupMutation = useMutation({
    mutationFn: async (payload: { email: string; password: string; name: string }) => {
      const response = await apiClient.post<{ user: AuthUser; accessToken: string }>('/auth/signup', payload)
      return response.data
    },
    onSuccess: (data) => {
      setAccessToken(data.accessToken)
      queryClient.setQueryData(['auth', 'me'], data.user)
    }
  })

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiClient.post('/auth/logout')
    },
    onSuccess: () => {
      setAccessToken(null)
      queryClient.setQueryData(['auth', 'me'], null)
      queryClient.invalidateQueries({ queryKey: ['orders'] })
    }
  })

  const value = useMemo<AuthContextValue>(
    () => ({
      user: meQuery.data ?? null,
      isLoading: meQuery.isLoading,
      login: async (input) => {
        await loginMutation.mutateAsync(input)
      },
      signup: async (input) => {
        await signupMutation.mutateAsync(input)
      },
      logout: async () => {
        await logoutMutation.mutateAsync()
      }
    }),
    [meQuery.data, meQuery.isLoading, loginMutation, signupMutation, logoutMutation]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
