// services/auth.service.ts
import { createClient } from '@/lib/supabase/client'
import { prisma } from '@/lib/prisma'
import type { LoginCredentials, SignupData, AuthResponse, UserProfile } from '../types/auth'

class AuthService {
  private supabase = createClient()

  /**
   * Login com email e senha
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const { data, error } = await this.supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password,
      })

      if (error) {
        return {
          success: false,
          error: this.translateError(error.message),
        }
      }

      if (!data.user) {
        return {
          success: false,
          error: 'Erro ao fazer login',
        }
      }

      // Busca perfil do usuário no Prisma
      const userProfile = await this.getUserProfile(data.user.id)

      if (!userProfile) {
        return {
          success: false,
          error: 'Perfil de usuário não encontrado',
        }
      }

      if (!userProfile.isActive) {
        await this.logout()
        return {
          success: false,
          error: 'Usuário inativo. Entre em contato com o administrador.',
        }
      }

      return {
        success: true,
        message: 'Login realizado com sucesso',
        user: userProfile,
      }
    } catch (error) {
      console.error('Login error:', error)
      return {
        success: false,
        error: 'Erro inesperado ao fazer login',
      }
    }
  }

  /**
   * Logout
   */
  async logout(): Promise<void> {
    await this.supabase.auth.signOut()
  }

  /**
   * Signup (apenas admins podem criar usuários)
   * Este método deve ser chamado por uma API protegida
   */
  async signup(data: SignupData): Promise<AuthResponse> {
    try {
      const { data: authData, error } = await this.supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            name: data.name,
          },
        },
      })

      if (error) {
        return {
          success: false,
          error: this.translateError(error.message),
        }
      }

      if (!authData.user) {
        return {
          success: false,
          error: 'Erro ao criar usuário',
        }
      }

      return {
        success: true,
        message: 'Usuário criado com sucesso',
      }
    } catch (error) {
      console.error('Signup error:', error)
      return {
        success: false,
        error: 'Erro inesperado ao criar usuário',
      }
    }
  }

  /**
   * Recuperar senha
   */
  async resetPassword(email: string): Promise<AuthResponse> {
    try {
      const { error } = await this.supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/reset-password`,
      })

      if (error) {
        return {
          success: false,
          error: this.translateError(error.message),
        }
      }

      return {
        success: true,
        message: 'Email de recuperação enviado. Verifique sua caixa de entrada.',
      }
    } catch (error) {
      console.error('Reset password error:', error)
      return {
        success: false,
        error: 'Erro ao enviar email de recuperação',
      }
    }
  }

  /**
   * Atualizar senha
   */
  async updatePassword(newPassword: string): Promise<AuthResponse> {
    try {
      const { error } = await this.supabase.auth.updateUser({
        password: newPassword,
      })

      if (error) {
        return {
          success: false,
          error: this.translateError(error.message),
        }
      }

      return {
        success: true,
        message: 'Senha atualizada com sucesso',
      }
    } catch (error) {
      console.error('Update password error:', error)
      return {
        success: false,
        error: 'Erro ao atualizar senha',
      }
    }
  }

  /**
   * Obter sessão atual
   */
  async getSession() {
    const { data } = await this.supabase.auth.getSession()
    return data.session
  }

  /**
   * Obter usuário atual
   */
  async getCurrentUser() {
    const { data } = await this.supabase.auth.getUser()
    return data.user
  }

  /**
   * Buscar perfil do usuário no Prisma
   */
  private async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          name: true,
          isAdmin: true,
          isActive: true,
          phone: true,
          avatarUrl: true,
          createdAt: true,
          updatedAt: true,
        },
      })

      return user
        ? {
            ...user,
            phone: user.phone ?? undefined,
            avatarUrl: user.avatarUrl ?? undefined,
          }
        : null
    } catch (error) {
      console.error('Error fetching user profile:', error)
      return null
    }
  }

  /**
   * Traduzir erros do Supabase para português
   */
  private translateError(error: string): string {
    const errorMap: Record<string, string> = {
      'Invalid login credentials': 'Email ou senha incorretos',
      'Email not confirmed': 'Email não confirmado',
      'User already registered': 'Email já cadastrado',
      'Password should be at least 6 characters': 'A senha deve ter pelo menos 6 caracteres',
      'Unable to validate email address: invalid format':
        'Formato de email inválido',
      'User not found': 'Usuário não encontrado',
      'Email rate limit exceeded': 'Muitas tentativas. Tente novamente mais tarde.',
    }

    return errorMap[error] || error
  }
}

export const authService = new AuthService()
