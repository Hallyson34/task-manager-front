// app/api/cars/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { createClientServer } from '../../../lib/supabase/server'
import {
  createCarSchema,
  listCarsFiltersSchema,
  resolveCarDisplayName,
} from '../../../lib/dto/car.dto'
import { createUniqueCarSlugGlobal } from '@/lib/cars/unique-car-slug'

/** Select de listagem sem `name` (DB legado antes da migration da coluna). */
const carListSelectBase = {
  id: true,
  brand: true,
  model: true,
  version: true,
  category: true,
  yearModel: true,
  price: true,
  mileage: true,
  color: true,
  fuelType: true,
  transmission: true,
  slug: true,
  images: true,
  highlights: true,
  active: true,
  sold: true,
  featured: true,
  viewCount: true,
  createdAt: true,
} as const

const carListSelectWithName = { ...carListSelectBase, name: true as const }

function isMissingDbColumnError(e: unknown): boolean {
  return e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2022'
}

/**
 * GET /api/cars - Listar carros com filtros
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl

    // Parse e validação dos filtros
    const filters = listCarsFiltersSchema.parse({
      page: Number(searchParams.get('page')) || 1,
      limit: Number(searchParams.get('limit')) || 100,
      brand: searchParams.get('brand') || undefined,
      model: searchParams.get('model') || undefined,
      yearMin: searchParams.get('yearMin') ? Number(searchParams.get('yearMin')) : undefined,
      yearMax: searchParams.get('yearMax') ? Number(searchParams.get('yearMax')) : undefined,
      priceMin: searchParams.get('priceMin') ? Number(searchParams.get('priceMin')) : undefined,
      priceMax: searchParams.get('priceMax') ? Number(searchParams.get('priceMax')) : undefined,
      mileageMax: searchParams.get('mileageMax')
        ? Number(searchParams.get('mileageMax'))
        : undefined,
      category: searchParams.get('category') || undefined,
      fuelType: searchParams.get('fuelType') || undefined,
      transmission: searchParams.get('transmission') || undefined,
      color: searchParams.get('color') || undefined,
      active: searchParams.get('active') === 'true' ? true : undefined,
      sold: searchParams.get('sold') === 'true' ? true : undefined,
      featured: searchParams.get('featured') === 'true' ? true : undefined,
      search: searchParams.get('search') || undefined,
      sortBy: (searchParams.get('sortBy') as any) || 'createdAt',
      sortOrder: (searchParams.get('sortOrder') as any) || 'desc',
    })

    // Build where clause
    const where: any = {
      deletedAt: null, // Não mostrar deletados
    }

    if (filters.brand) where.brand = { contains: filters.brand, mode: 'insensitive' }
    if (filters.model) where.model = { contains: filters.model, mode: 'insensitive' }
    if (filters.yearMin || filters.yearMax) {
      where.yearModel = {}
      if (filters.yearMin) where.yearModel.gte = filters.yearMin
      if (filters.yearMax) where.yearModel.lte = filters.yearMax
    }
    if (filters.priceMin || filters.priceMax) {
      where.price = {}
      if (filters.priceMin) where.price.gte = filters.priceMin
      if (filters.priceMax) where.price.lte = filters.priceMax
    }
    if (filters.mileageMax) where.mileage = { lte: filters.mileageMax }
    if (filters.category) where.category = filters.category
    if (filters.fuelType) where.fuelType = filters.fuelType
    if (filters.transmission) where.transmission = filters.transmission
    if (filters.color) where.color = filters.color
    if (filters.active !== undefined) where.active = filters.active
    if (filters.sold !== undefined) where.sold = filters.sold
    if (filters.featured !== undefined) where.featured = filters.featured

    // Busca textual
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { brand: { contains: filters.search, mode: 'insensitive' } },
        { model: { contains: filters.search, mode: 'insensitive' } },
        { version: { contains: filters.search, mode: 'insensitive' } },
      ]
    }

    // Paginação
    const skip = (filters.page - 1) * filters.limit

    const listArgs = {
      where,
      skip,
      take: filters.limit,
      orderBy: { [filters.sortBy]: filters.sortOrder } as Record<
        string,
        'asc' | 'desc'
      >,
    }

    let cars: unknown[]
    let total: number
    try {
      const [rows, count] = await Promise.all([
        prisma.car.findMany({ ...listArgs, select: carListSelectWithName }),
        prisma.car.count({ where }),
      ])
      cars = rows
      total = count
    } catch (e) {
      if (!isMissingDbColumnError(e)) throw e
      const rows = await prisma.car.findMany({
        ...listArgs,
        select: carListSelectBase,
      })
      cars = rows.map((c) => ({
        ...c,
        name: resolveCarDisplayName({
          brand: c.brand,
          model: c.model,
          version: c.version,
        }),
      }))
      total = await prisma.car.count({ where })
    }

    return NextResponse.json({
      data: cars,
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total,
        totalPages: Math.ceil(total / filters.limit),
      },
    })
  } catch (error) {
    console.error('List cars error:', error)
    return NextResponse.json({ error: 'Erro ao listar carros' }, { status: 500 })
  }
}

/**
 * POST /api/cars - Criar novo carro
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClientServer()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
    }

    const body = await request.json()
    const validation = createCarSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0]?.message ?? 'Dados inválidos' },
        { status: 400 }
      )
    }

    const data = validation.data

    const name = resolveCarDisplayName({
      name: data.name,
      brand: data.brand,
      model: data.model,
      version: data.version,
    })
    if (!name.trim()) {
      return NextResponse.json(
        { error: 'Nome do carro inválido (preencha o nome ou marca/modelo).' },
        { status: 400 },
      )
    }

    let slug: string
    try {
      slug = await createUniqueCarSlugGlobal(
        data.brand,
        data.model,
        data.yearModel,
        data.color,
      )
    } catch {
      return NextResponse.json({ error: 'Não foi possível gerar slug único' }, { status: 500 })
    }

    // Criar carro (id opcional: enviado pelo client para upload antes do create)
    const versionNorm =
      data.version != null && String(data.version).trim() !== ''
        ? String(data.version).trim()
        : null

    const createData: Record<string, unknown> = {
      ...data,
      name,
      version: versionNorm,
      slug,
      imagesThumbnails: data.imagesThumbnails ?? [],
      imagePaths: data.imagePaths ?? [],
      imageThumbnailPaths: data.imageThumbnailPaths ?? [],
      createdById: user.id,
    }
    if (data.id) createData.id = data.id

    const car = await prisma.car.create({
      data: createData as any,
    })

    return NextResponse.json(car, { status: 201 })
  } catch (error) {
    console.error('Create car error:', error)
    return NextResponse.json({ error: 'Erro ao criar carro' }, { status: 500 })
  }
}
