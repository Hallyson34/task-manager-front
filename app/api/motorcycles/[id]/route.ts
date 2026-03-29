import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createClientServer } from '../../../../lib/supabase/server'
import { updateMotorcycleSchema } from '../../../../lib/dto/motorcycle.dto'
import { createAuditLog, getClientIP, getUserAgent } from '../../../../lib/audit'

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

/**
 * GET /api/motorcycles/:id - Buscar moto por ID (UUID) ou por slug
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const isUuid = UUID_REGEX.test(id)
    const motorcycle = await prisma.motorcycle.findUnique({
      where: isUuid ? { id } : { slug: id },
      include: {
        createdBy: { select: { name: true } },
        updatedBy: { select: { name: true } },
      },
    })

    if (!motorcycle || motorcycle.deletedAt) {
      return NextResponse.json(
        { error: 'Moto não encontrada' },
        { status: 404 },
      )
    }

    return NextResponse.json(motorcycle)
  } catch (error) {
    console.error('Get motorcycle error:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar moto' },
      { status: 500 },
    )
  }
}

/**
 * PATCH /api/motorcycles/:id - Atualizar moto
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const supabase = await createClientServer()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
    }

    const body = (await request.json()) as Record<string, unknown>
    const validation = updateMotorcycleSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0]?.message ?? 'Dados inválidos' },
        { status: 400 },
      )
    }

    const motoBefore = await prisma.motorcycle.findUnique({ where: { id } })

    if (!motoBefore || motoBefore.deletedAt) {
      return NextResponse.json(
        { error: 'Moto não encontrada' },
        { status: 404 },
      )
    }

    const data = validation.data
    const requestedKeys = new Set(
      Object.keys(body).filter((k) => k !== 'id'),
    )

    const patchData: Record<string, unknown> = { updatedById: user.id }
    for (const key of requestedKeys) {
      if (!Object.prototype.hasOwnProperty.call(data, key)) continue
      patchData[key] = (data as Record<string, unknown>)[key]
    }

    const motoAfter = await prisma.motorcycle.update({
      where: { id },
      data: patchData as any,
    })

    await createAuditLog({
      userId: user.id,
      entityType: 'Motorcycle',
      entityId: id,
      action: 'UPDATE',
      before: motoBefore,
      after: motoAfter,
      ipAddress: getClientIP(request),
      userAgent: getUserAgent(request),
    })

    return NextResponse.json(motoAfter)
  } catch (error) {
    console.error('Update motorcycle error:', error)
    return NextResponse.json(
      { error: 'Erro ao atualizar moto' },
      { status: 500 },
    )
  }
}

/**
 * DELETE /api/motorcycles/:id - Soft delete
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const supabase = await createClientServer()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
    }

    const motoBefore = await prisma.motorcycle.findUnique({ where: { id } })

    if (!motoBefore || motoBefore.deletedAt) {
      return NextResponse.json(
        { error: 'Moto não encontrada' },
        { status: 404 },
      )
    }

    await prisma.motorcycle.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        deletedById: user.id,
        active: false,
      },
    })

    await createAuditLog({
      userId: user.id,
      entityType: 'Motorcycle',
      entityId: id,
      action: 'DELETE',
      before: motoBefore,
      after: null,
      ipAddress: getClientIP(request),
      userAgent: getUserAgent(request),
    })

    return NextResponse.json({ message: 'Moto removida com sucesso' })
  } catch (error) {
    console.error('Delete motorcycle error:', error)
    return NextResponse.json(
      { error: 'Erro ao remover moto' },
      { status: 500 },
    )
  }
}
