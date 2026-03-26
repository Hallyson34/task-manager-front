// app/api/auth/me/route.ts
import { NextResponse } from 'next/server'
import { createClientServer } from '../../../../lib/supabase/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const supabase = await createClientServer()

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()

    if (error || !user) {
      return NextResponse.json(
        {
          error: 'Não autenticado',
        },
        { status: 401 }
      )
    }

    // Buscar perfil completo no Prisma
    const userProfile = await prisma.user.findUnique({
      where: { id: user.id },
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
      return NextResponse.json(
        {
          error: 'Perfil não encontrado',
        },
        { status: 404 }
      )
    }

    if (!userProfile.isActive) {
      return NextResponse.json(
        {
          error: 'Usuário inativo',
        },
        { status: 403 }
      )
    }

    return NextResponse.json(userProfile)
  } catch (error) {
    console.error('Get user error:', error)
    return NextResponse.json(
      {
        error: 'Erro ao buscar usuário',
      },
      { status: 500 }
    )
  }
}
