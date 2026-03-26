// types/auth.ts
import { User as SupabaseUser } from '@supabase/supabase-js'

export interface AuthUser extends SupabaseUser {
  // Campos adicionais se necessário
}

export interface UserProfile {
  id: string
  email: string
  name: string
  isAdmin: boolean
  isActive: boolean
  phone?: string
  avatarUrl?: string
  createdAt: Date
  updatedAt: Date
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface SignupData extends LoginCredentials {
  name: string
}

export interface AuthResponse {
  success: boolean
  message?: string
  user?: UserProfile
  error?: string
}

export interface Session {
  user: AuthUser
  access_token: string
  refresh_token: string
  expires_at: number
}
