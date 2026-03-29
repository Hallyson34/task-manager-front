// lib/dto/user.dto.ts
import { z } from 'zod'

export const createUserSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
  name: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
  isAdmin: z.boolean().default(false),
  phone: z.string().optional(),
})

export const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().optional(),
  avatarUrl: z.string().url().optional(),
  isActive: z.boolean().optional(),
  isAdmin: z.boolean().optional(),
})

export const listUsersFiltersSchema = z.object({
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(100),
  isAdmin: z.boolean().optional(),
  isActive: z.boolean().optional(),
  search: z.string().optional(), // Busca em name ou email
  sortBy: z.enum(['name', 'email', 'createdAt']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

export type CreateUserDTO = z.infer<typeof createUserSchema>
export type UpdateUserDTO = z.infer<typeof updateUserSchema>
export type ListUsersFiltersDTO = z.infer<typeof listUsersFiltersSchema>
