// lib/dto/car.dto.ts
import { z } from 'zod'

/**
 * DTO para criar carro
 */
export const createCarSchema = z.object({
  id: z.string().uuid().optional(), // enviado pelo client para upload de imagens antes do create
  // Informações Básicas
  brand: z.string().min(1, 'Marca é obrigatória'),
  model: z.string().min(1, 'Modelo é obrigatório'),
  version: z.string().optional(),
  category: z.string().min(1, 'Categoria é obrigatória'),

  // Ano e Quilometragem
  yearManufacture: z.number().min(1900).max(new Date().getFullYear() + 1),
  yearModel: z.number().min(1900).max(new Date().getFullYear() + 1),
  mileage: z.number().min(0).optional(),

  // Motor
  fuelType: z.string(),
  transmission: z.string(),
  engineSize: z.string().optional(),

  // Aparência
  color: z.string().min(1, 'Cor é obrigatória'),

  // Preço
  price: z.number().positive('Preço deve ser maior que zero'),
  acceptsTrade: z.boolean().default(false),

  // Características
  doors: z.number().min(2).max(5).default(4),
  seats: z.number().min(2).max(9).default(5),

  // Opcionais (JSON)
  features: z.array(z.any()).default([]),

  // Documentação
  licensePlateEnd: z.string().max(1).optional(),

  // Observações
  observations: z.string().optional(),
  highlights: z.string().optional(),

  // Imagens (URLs e paths no Storage para deletar)
  images: z.array(z.string().url()).default([]),
  imagesThumbnails: z.array(z.string().url()).default([]),
  imagePaths: z.array(z.string()).default([]),
  imageThumbnailPaths: z.array(z.string()).default([]),

  // SEO
  metaTitle: z.string().max(100).optional(),
  metaDescription: z.string().max(200).optional(),

  // Status
  active: z.boolean().default(true),
  featured: z.boolean().default(false),
})

/**
 * DTO para atualizar carro
 */
export const updateCarSchema = createCarSchema.partial()

/**
 * DTO para marcar como vendido
 */
export const markAsSoldSchema = z.object({
  sold: z.literal(true),
})

/**
 * DTO para filtros de listagem
 */
export const listCarsFiltersSchema = z.object({
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(20),
  brand: z.string().optional(),
  model: z.string().optional(),
  yearMin: z.number().optional(),
  yearMax: z.number().optional(),
  priceMin: z.number().optional(),
  priceMax: z.number().optional(),
  mileageMax: z.number().optional(),
  category: z.string().optional(),
  fuelType: z.string().optional(),
  transmission: z.string().optional(),
  color: z.string().optional(),
  active: z.boolean().optional(),
  sold: z.boolean().optional(),
  featured: z.boolean().optional(),
  search: z.string().optional(), // Busca em brand, model, version
  sortBy: z.enum(['price', 'yearModel', 'mileage', 'createdAt', 'viewCount']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

export type CreateCarDTO = z.infer<typeof createCarSchema>
export type UpdateCarDTO = z.infer<typeof updateCarSchema>
export type MarkAsSoldDTO = z.infer<typeof markAsSoldSchema>
export type ListCarsFiltersDTO = z.infer<typeof listCarsFiltersSchema>
