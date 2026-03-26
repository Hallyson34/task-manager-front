// app/api/error-logs/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createClientServer } from '../../../../lib/supabase/server'
import { updateErrorLogSchema } from '../../../../lib/dto/error-log.dto'

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const supabase = await createClientServer()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
    }

    const body = await request.json()
    const validation = updateErrorLogSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0]?.message ?? 'Dados inválidos' },
        { status: 400 }
      )
    }

    const errorLog = await prisma.errorLog.update({
      where: { id },
      data: {
        resolved: validation.data.resolved,
        resolvedAt: validation.data.resolved ? new Date() : null,
        resolvedBy: validation.data.resolved ? user.id : null,
      },
    })

    return NextResponse.json(errorLog)
  } catch (error) {
    console.error('Update error log error:', error)
    return NextResponse.json({ error: 'Erro ao atualizar log' }, { status: 500 })
  }
}
