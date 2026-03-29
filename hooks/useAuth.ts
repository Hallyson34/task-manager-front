// hooks/useAuth.ts
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '../lib/supabase/client'
import { authService } from '@/services/auth.service'
import type { UserProfile } from '../types/auth'
import type { User } from '@supabase/supabase-js'

interface UseAuthReturn {
  user: UserProfile | null
  supabaseUser: User | null
  loading: boolean
  isAuthenticated: boolean
  isAdmin: boolean
  login: (email: string, password: string) => Promise<boolean>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [supabaseUser, setSupabaseUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  // Carregar usuário na inicialização
  useEffect(() => {
    loadUser()

    // Listener para mudanças de auth
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session) {
        await loadUser()
      } else if (event === 'SIGNED_OUT') {
        setUser(null)
        setSupabaseUser(null)
      } else if (event === 'TOKEN_REFRESHED') {
        await loadUser()
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const loadUser = async () => {
    try {
      setLoading(true)
      const session = await authService.getSession()

      if (!session) {
        setUser(null)
        setSupabaseUser(null)
        return
      }

      setSupabaseUser(session.user)

      // Buscar perfil completo via API
      const response = await fetch('/api/auth/me')
      if (response.ok) {
        const profile = await response.json()
        setUser(profile)
      }
    } catch (error) {
      console.error('Error loading user:', error)
      setUser(null)
      setSupabaseUser(null)
    } finally {
      setLoading(false)
    }
  }

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const result = await authService.login({ email, password })

      if (result.success && result.user) {
        setUser(result.user)
        const session = await authService.getSession()
        setSupabaseUser(session?.user ?? null)
        return true
      }

      return false
    } catch (error) {
      console.error('Login error:', error)
      return false
    }
  }

  const logout = async () => {
    try {
      await authService.logout()
      setUser(null)
      setSupabaseUser(null)
      router.push('/login')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  const refreshUser = async () => {
    await loadUser()
  }

  return {
    user,
    supabaseUser,
    loading,
    isAuthenticated: !!user && !!supabaseUser,
    isAdmin: user?.isAdmin ?? false,
    login,
    logout,
    refreshUser,
  }
}
