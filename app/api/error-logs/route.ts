// app/api/error-logs/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createClientServer } from '../../../lib/supabase/server'
import { createErrorLogSchema, listErrorLogsFiltersSchema } from '../../../lib/dto/error-log.dto'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClientServer()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
    }

    const { searchParams } = request.nextUrl
    const filters = listErrorLogsFiltersSchema.parse({
      page: Number(searchParams.get('page')) || 1,
      limit: Number(searchParams.get('limit')) || 100,
      severity: searchParams.get('severity') as any,
      errorType: searchParams.get('errorType') || undefined,
      resolved: searchParams.get('resolved') === 'true' ? true : searchParams.get('resolved') === 'false' ? false : undefined,
      sortBy: (searchParams.get('sortBy') as any) || 'createdAt',
      sortOrder: (searchParams.get('sortOrder') as any) || 'desc',
    })

    const where: any = {}

    if (filters.severity) where.severity = filters.severity
    if (filters.errorType) where.errorType = filters.errorType
    if (filters.resolved !== undefined) where.resolved = filters.resolved

    const skip = (filters.page - 1) * filters.limit

    const [errorLogs, total] = await Promise.all([
      prisma.errorLog.findMany({
        where,
        skip,
        take: filters.limit,
        orderBy: { [filters.sortBy]: filters.sortOrder },
        select: {
          id: true,
          errorType: true,
          severity: true,
          message: true,
          url: true,
          browser: true,
          os: true,
          resolved: true,
          resolvedAt: true,
          createdAt: true,
        },
      }),
      prisma.errorLog.count({ where }),
    ])

    return NextResponse.json({
      data: errorLogs,
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total,
        totalPages: Math.ceil(total / filters.limit),
      },
    })
  } catch (error) {
    console.error('List error logs error:', error)
    return NextResponse.json({ error: 'Erro ao listar logs' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validation = createErrorLogSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0]?.message ?? 'Dados inválidos' },
        { status: 400 }
      )
    }

    const errorLog = await prisma.errorLog.create({
      data: validation.data,
    })

    return NextResponse.json(errorLog, { status: 201 })
  } catch (error) {
    console.error('Create error log error:', error)
    return NextResponse.json({ error: 'Erro ao criar log' }, { status: 500 })
  }
}
