// lib/dto/error-log.dto.ts
import { z } from 'zod'

export const createErrorLogSchema = z.object({
  errorType: z.string(),
  severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
  message: z.string(),
  stackTrace: z.string().optional(),
  context: z.any().optional(),
  url: z.string().optional(),
  userAgent: z.string().optional(),
  browser: z.string().optional(),
  os: z.string().optional(),
})

export const updateErrorLogSchema = z.object({
  resolved: z.boolean(),
})

export const listErrorLogsFiltersSchema = z.object({
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(100),
  severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
  errorType: z.string().optional(),
  resolved: z.boolean().optional(),
  dateFrom: z.date().optional(),
  dateTo: z.date().optional(),
  sortBy: z.enum(['createdAt', 'severity']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

export type CreateErrorLogDTO = z.infer<typeof createErrorLogSchema>
export type UpdateErrorLogDTO = z.infer<typeof updateErrorLogSchema>
export type ListErrorLogsFiltersDTO = z.infer<typeof listErrorLogsFiltersSchema>
