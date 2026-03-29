// app/api/motorcycles/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createClientServer } from '../../../lib/supabase/server'
import { createMotorcycleSchema, listMotorcyclesFiltersSchema } from '../../../lib/dto/motorcycle.dto'
import { generateSlug } from '../../../lib/seo'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl

    const filters = listMotorcyclesFiltersSchema.parse({
      page: Number(searchParams.get('page')) || 1,
      limit: Number(searchParams.get('limit')) || 100,
      brand: searchParams.get('brand') || undefined,
      model: searchParams.get('model') || undefined,
      yearMin: searchParams.get('yearMin') ? Number(searchParams.get('yearMin')) : undefined,
      yearMax: searchParams.get('yearMax') ? Number(searchParams.get('yearMax')) : undefined,
      priceMin: searchParams.get('priceMin') ? Number(searchParams.get('priceMin')) : undefined,
      priceMax: searchParams.get('priceMax') ? Number(searchParams.get('priceMax')) : undefined,
      style: searchParams.get('style') || undefined,
      cylinderCapacity: searchParams.get('cylinderCapacity') || undefined,
      active: searchParams.get('active') === 'true' ? true : undefined,
      sold: searchParams.get('sold') === 'true' ? true : undefined,
      featured: searchParams.get('featured') === 'true' ? true : undefined,
      search: searchParams.get('search') || undefined,
      sortBy: (searchParams.get('sortBy') as any) || 'createdAt',
      sortOrder: (searchParams.get('sortOrder') as any) || 'desc',
    })

    const where: any = { deletedAt: null }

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
    if (filters.style) where.style = filters.style
    if (filters.cylinderCapacity) where.cylinderCapacity = filters.cylinderCapacity
    if (filters.active !== undefined) where.active = filters.active
    if (filters.sold !== undefined) where.sold = filters.sold
    if (filters.featured !== undefined) where.featured = filters.featured

    if (filters.search) {
      where.OR = [
        { brand: { contains: filters.search, mode: 'insensitive' } },
        { model: { contains: filters.search, mode: 'insensitive' } },
      ]
    }

    const skip = (filters.page - 1) * filters.limit

    const [motorcycles, total] = await Promise.all([
      prisma.motorcycle.findMany({
        where,
        skip,
        take: filters.limit,
        orderBy: { [filters.sortBy]: filters.sortOrder },
        select: {
          id: true,
          brand: true,
          model: true,
          yearModel: true,
          price: true,
          mileage: true,
          color: true,
          style: true,
          cylinderCapacity: true,
          slug: true,
          images: true,
          active: true,
          sold: true,
          featured: true,
          viewCount: true,
          createdAt: true,
        },
      }),
      prisma.motorcycle.count({ where }),
    ])

    return NextResponse.json({
      data: motorcycles,
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total,
        totalPages: Math.ceil(total / filters.limit),
      },
    })
  } catch (error) {
    console.error('List motorcycles error:', error)
    return NextResponse.json({ error: 'Erro ao listar motos' }, { status: 500 })
  }
}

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
    const validation = createMotorcycleSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0]?.message ?? 'Dados inválidos' },
        { status: 400 }
      )
    }

    const data = validation.data
    const slug = generateSlug(data.brand, data.model, data.yearModel, data.color)

    const existingMoto = await prisma.motorcycle.findUnique({ where: { slug } })
    if (existingMoto) {
      return NextResponse.json({ error: 'Moto com esse slug já existe' }, { status: 400 })
    }

    const createData: Record<string, unknown> = {
      ...data,
      slug,
      imagesThumbnails: data.imagesThumbnails ?? [],
      imagePaths: data.imagePaths ?? [],
      imageThumbnailPaths: data.imageThumbnailPaths ?? [],
      createdById: user.id,
    }
    if (data.id) createData.id = data.id

    const motorcycle = await prisma.motorcycle.create({
      data: createData as any,
    })

    return NextResponse.json(motorcycle, { status: 201 })
  } catch (error) {
    console.error('Create motorcycle error:', error)
    return NextResponse.json({ error: 'Erro ao criar moto' }, { status: 500 })
  }
}
