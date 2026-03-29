// lib/dto/car.dto.ts
import { z } from 'zod'

/** Nome exibido: usa `name` se preenchido; senão monta Marca + Modelo + Versão. */
export function resolveCarDisplayName(parts: {
  name?: string | null
  brand: string
  model: string
  version?: string | null
}): string {
  const explicit = parts.name?.trim()
  if (explicit) return explicit
  return [parts.brand, parts.model, parts.version]
    .map((s) => (s ?? '').trim())
    .filter(Boolean)
    .join(' ')
}

/**
 * DTO para criar carro
 */
export const createCarSchema = z.object({
  // Opcional: só envie se já gerou UUID no client para upload de imagens antes do POST (senão a API cria o id).
  id: z.string().uuid().optional(),
  // Informações Básicas
  brand: z.string().min(1, 'Marca é obrigatória'),
  model: z.string().min(1, 'Modelo é obrigatório'),
  /** Opcional na API: se omitido ou vazio, o servidor monta a partir de marca/modelo/versão */
  name: z.string().max(255).optional(),
  version: z.string().max(100).optional().nullable(),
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

  // Características
  doors: z.number().min(2).max(5).default(4),
  seats: z.number().min(2).max(9).default(5),

  // Opcionais: [{ "category": "conforto", "name": "Ar Condicionado", "checked": true }, ...]
  features: z.array(z.any()).default([]),

  // Documentação
  licensePlateEnd: z.string().max(1).optional(),

  // Observações
  observations: z.string().optional(),
  highlights: z.string().optional(),

  // Imagens públicas (https) + paths no bucket (ex.: cars/{uuid}/0.webp) alinhados por índice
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
 * Cadastro em lote: cada item segue o mesmo formato de createCarSchema.
 * Imagens: envie URLs/paths já gerados após upload (compressão continua no fluxo de upload no client /api/storage/vehicle/upload).
 */
export const createCarBatchSchema = z.object({
  cars: z.array(createCarSchema).min(1).max(50),
})

/**
 * DTO para atualizar carro (parcial).
 * Atenção: o `parse` pode preencher `.default([])` em campos omitidos — no PATCH da API,
 * aplique só as chaves enviadas no JSON, não o objeto `data` inteiro.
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
  /** Listagens públicas pedem até 1000 itens para filtrar no cliente */
  limit: z.number().min(1).max(1000).default(100),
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
  search: z.string().optional(), // Busca em name, brand, model, version
  sortBy: z.enum(['price', 'yearModel', 'mileage', 'createdAt', 'viewCount']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

export type CreateCarDTO = z.infer<typeof createCarSchema>
export type CreateCarBatchDTO = z.infer<typeof createCarBatchSchema>
export type UpdateCarDTO = z.infer<typeof updateCarSchema>
export type MarkAsSoldDTO = z.infer<typeof markAsSoldSchema>
export type ListCarsFiltersDTO = z.infer<typeof listCarsFiltersSchema>
