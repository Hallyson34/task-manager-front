// app/api/auth/reset-password/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClientServer } from '../../../../lib/supabase/server'

const resetSchema = z.object({
  email: z.string().email('Email inválido'),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validação
    const validation = resetSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: validation.error.issues[0]?.message ?? 'Dados inválidos',
        },
        { status: 400 }
      )
    }

    const { email } = validation.data
    const supabase = await createClientServer()

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/update-password`,
    })

    if (error) {
      return NextResponse.json(
        {
          success: false,
          error: 'Erro ao enviar email de recuperação',
        },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Email de recuperação enviado. Verifique sua caixa de entrada.',
    })
  } catch (error) {
    console.error('Reset password API error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Erro interno do servidor',
      },
      { status: 500 }
    )
  }
}
