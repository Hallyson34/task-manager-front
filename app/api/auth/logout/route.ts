import { NextResponse } from 'next/server'
import { createClientServer } from '../../../../lib/supabase/server'

export async function POST() {
  try {
    const supabase = await createClientServer()
    await supabase.auth.signOut()

    return NextResponse.json({
      success: true,
      message: 'Logout realizado com sucesso',
    })
  } catch (error) {
    console.error('Logout API error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Erro ao fazer logout',
      },
      { status: 500 }
    )
  }
}
