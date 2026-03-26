// app/api/auth/update-password/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClientServer } from '../../../../lib/supabase/server'

const updatePasswordSchema = z.object({
  password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
})

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClientServer()

    // Verificar se está autenticado
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: 'Não autenticado',
        },
        { status: 401 }
      )
    }

    const body = await request.json()

    // Validação
    const validation = updatePasswordSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: validation.error.issues[0]?.message ?? 'Dados inválidos',
        },
        { status: 400 }
      )
    }

    const { password } = validation.data

    const { error } = await supabase.auth.updateUser({
      password,
    })

    if (error) {
      return NextResponse.json(
        {
          success: false,
          error: 'Erro ao atualizar senha',
        },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Senha atualizada com sucesso',
    })
  } catch (error) {
    console.error('Update password API error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Erro interno do servidor',
      },
      { status: 500 }
    )
  }
}
