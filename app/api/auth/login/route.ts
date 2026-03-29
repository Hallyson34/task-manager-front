// app/api/auth/login/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClientServer } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { getClientIp } from '@/lib/auth/client-ip'
import {
  assertLoginAllowed,
  clearLoginFailures,
  loginRateLimitKey,
  recordLoginFailure,
} from '@/lib/auth/login-rate-limit'

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
})

const translateAuthError = (message: string): string => {
  const map: Record<string, string> = {
    'Invalid login credentials': 'Email ou senha incorretos',
    'Email not confirmed': 'Email não confirmado',
    'User not found': 'Usuário não encontrado',
    'Email rate limit exceeded': 'Muitas tentativas. Tente novamente mais tarde.',
  }
  return map[message] ?? message
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const payload = {
      email: body.email ?? body.username ?? '',
      password: body.password ?? '',
    }

    const validation = loginSchema.safeParse(payload)
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: validation.error.issues[0]?.message ?? 'Dados inválidos',
        },
        { status: 400 }
      )
    }

    const { email, password } = validation.data

    const rateKey = loginRateLimitKey(getClientIp(request), email)
    const allowed = assertLoginAllowed(rateKey)
    if (!allowed.ok) {
      const minutes = Math.ceil(allowed.retryAfterSec / 60)
      return NextResponse.json(
        {
          success: false,
          error: `Muitas tentativas de login. Aguarde cerca de ${minutes} minuto(s) e tente novamente.`,
        },
        {
          status: 429,
          headers: { 'Retry-After': String(allowed.retryAfterSec) },
        }
      )
    }

    // Cliente Supabase do servidor para que os cookies de sessão sejam setados na resposta
    const supabase = await createClientServer()
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (authError) {
      recordLoginFailure(rateKey)
      return NextResponse.json(
        { success: false, error: translateAuthError(authError.message) },
        { status: 401 }
      )
    }

    if (!authData.user) {
      recordLoginFailure(rateKey)
      return NextResponse.json(
        { success: false, error: 'Erro ao fazer login' },
        { status: 401 }
      )
    }

    const userProfile = await prisma.user.findUnique({
      where: { id: authData.user.id },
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

    if (!userProfile) {
      recordLoginFailure(rateKey)
      await supabase.auth.signOut()
      return NextResponse.json(
        { success: false, error: 'Perfil de usuário não encontrado' },
        { status: 401 }
      )
    }

    if (!userProfile.isActive) {
      recordLoginFailure(rateKey)
      await supabase.auth.signOut()
      return NextResponse.json(
        { success: false, error: 'Usuário inativo. Entre em contato com o administrador.' },
        { status: 401 }
      )
    }

    clearLoginFailures(rateKey)

    const user = {
      ...userProfile,
      phone: userProfile.phone ?? undefined,
      avatarUrl: userProfile.avatarUrl ?? undefined,
    }

    return NextResponse.json({
      success: true,
      message: 'Login realizado com sucesso',
      user,
    })
  } catch (error) {
    console.error('Login API error:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
