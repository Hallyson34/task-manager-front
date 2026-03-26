// app/api/cars/[id]/sold/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createClientServer } from '../../../../../lib/supabase/server'

/**
 * PATCH /api/cars/:id/sold - Marcar como vendido
 */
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

    const car = await prisma.car.findUnique({ where: { id } })

    if (!car || car.deletedAt) {
      return NextResponse.json({ error: 'Carro não encontrado' }, { status: 404 })
    }

    // Marcar como vendido
    const updatedCar = await prisma.car.update({
      where: { id },
      data: {
        sold: true,
        active: false, // Remover da listagem pública
        updatedById: user.id,
      },
    })

    return NextResponse.json({
      message: 'Carro marcado como vendido',
      car: updatedCar,
    })
  } catch (error) {
    console.error('Mark as sold error:', error)
    return NextResponse.json({ error: 'Erro ao marcar como vendido' }, { status: 500 })
  }
}
