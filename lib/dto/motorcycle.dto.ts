// lib/dto/motorcycle.dto.ts
import { z } from 'zod'

export const createMotorcycleSchema = z.object({
  id: z.string().uuid().optional(),
  brand: z.string().min(1, 'Marca é obrigatória'),
  model: z.string().min(1, 'Modelo é obrigatório'),
  version: z.string().optional(),
  category: z.string().optional(),

  yearManufacture: z.number().min(1900).max(new Date().getFullYear() + 1),
  yearModel: z.number().min(1900).max(new Date().getFullYear() + 1),
  mileage: z.number().min(0),

  fuelType: z.string(),
  transmission: z.string().default('Manual'),
  engineSize: z.string().optional(),
  enginePower: z.string().optional(),
  cylinderCapacity: z.string().optional(),

  style: z.string().optional(),
  condition: z.string().default('Seminova'),

  color: z.string().min(1, 'Cor é obrigatória'),

  price: z.number().positive('Preço deve ser maior que zero'),

  features: z.array(z.any()).default([]),

  licensePlateEnd: z.string().max(1).optional(),
  licensed: z.boolean().default(true),
  ownerCount: z.number().min(1).default(1),
  factoryReviewed: z.boolean().default(false),
  scheduledReviews: z.boolean().default(false),

  observations: z.string().optional(),
  highlights: z.string().optional(),

  images: z.array(z.string().url()).default([]),
  imagesThumbnails: z.array(z.string().url()).default([]),
  imagePaths: z.array(z.string()).default([]),
  imageThumbnailPaths: z.array(z.string()).default([]),

  metaTitle: z.string().max(100).optional(),
  metaDescription: z.string().max(200).optional(),

  active: z.boolean().default(true),
  featured: z.boolean().default(false),
})

/** Parcial; no PATCH não espalhar `data` inteiro — defaults de arrays podem zerar imagens. */
export const updateMotorcycleSchema = createMotorcycleSchema.partial()

export const listMotorcyclesFiltersSchema = z.object({
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(1000).default(100),
  brand: z.string().optional(),
  model: z.string().optional(),
  yearMin: z.number().optional(),
  yearMax: z.number().optional(),
  priceMin: z.number().optional(),
  priceMax: z.number().optional(),
  style: z.string().optional(),
  cylinderCapacity: z.string().optional(),
  active: z.boolean().optional(),
  sold: z.boolean().optional(),
  featured: z.boolean().optional(),
  search: z.string().optional(),
  sortBy: z.enum(['price', 'yearModel', 'mileage', 'createdAt']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

export type CreateMotorcycleDTO = z.infer<typeof createMotorcycleSchema>
export type UpdateMotorcycleDTO = z.infer<typeof updateMotorcycleSchema>
export type ListMotorcyclesFiltersDTO = z.infer<typeof listMotorcyclesFiltersSchema>
