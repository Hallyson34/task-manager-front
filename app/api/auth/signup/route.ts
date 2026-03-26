// app/api/auth/signup/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClientServer } from '../../../../lib/supabase/server'
import { prisma } from '@/lib/prisma'

const signupSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
  name: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
  isAdmin: z.boolean().default(false),
  phone: z.string().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClientServer()

    // Verificar se quem está criando é admin
    const {
      data: { user: currentUser },
    } = await supabase.auth.getUser()

    if (!currentUser) {
      return NextResponse.json(
        {
          success: false,
          error: 'Não autenticado',
        },
        { status: 401 }
      )
    }

    const currentUserProfile = await prisma.user.findUnique({
      where: { id: currentUser.id },
    })

    if (!currentUserProfile?.isAdmin) {
      return NextResponse.json(
        {
          success: false,
          error: 'Apenas administradores podem criar usuários',
        },
        { status: 403 }
      )
    }

    const body = await request.json()

    // Validação
    const validation = signupSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: validation.error.issues[0]?.message ?? 'Dados inválidos',
        },
        { status: 400 }
      )
    }

    const { email, password, name, isAdmin, phone } = validation.data

    // Criar usuário no Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirma email
      user_metadata: {
        name,
      },
    })

    if (authError || !authData.user) {
      return NextResponse.json(
        {
          success: false,
          error: authError?.message || 'Erro ao criar usuário',
        },
        { status: 400 }
      )
    }

    // Criar perfil no Prisma
    const userProfile = await prisma.user.create({
      data: {
        id: authData.user.id,
        email,
        name,
        isAdmin,
        phone,
        isActive: true,
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Usuário criado com sucesso',
      user: {
        id: userProfile.id,
        email: userProfile.email,
        name: userProfile.name,
        isAdmin: userProfile.isAdmin,
      },
    })
  } catch (error) {
    console.error('Signup API error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Erro interno do servidor',
      },
      { status: 500 }
    )
  }
}
