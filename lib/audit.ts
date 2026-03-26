// lib/audit.ts
import {prisma} from '@/lib/prisma'

type EntityType = 'Car' | 'Motorcycle' | 'User'
type Action = 'CREATE' | 'UPDATE' | 'DELETE' | 'RESTORE'

interface AuditLogParams {
  userId?: string
  entityType: EntityType
  entityId: string
  action: Action
  before?: any
  after?: any
  ipAddress?: string
  userAgent?: string
}

export async function createAuditLog({
  userId,
  entityType,
  entityId,
  action,
  before,
  after,
  ipAddress,
  userAgent,
}: AuditLogParams) {
  try {
    // Detecta quais campos mudaram
    const changes = detectChanges(before, after)
    
    await prisma.auditLog.create({
      data: {
        userId,
        entityType,
        entityId,
        carId: entityType === 'Car' ? entityId : undefined,
        motorcycleId: entityType === 'Motorcycle' ? entityId : undefined,
        action,
        changes: {
          before,
          after,
          changedFields: changes,
        },
        ipAddress,
        userAgent,
      },
    })
  } catch (error) {
    console.error('Erro ao criar audit log:', error)
    // Não quebra a aplicação se o log falhar
  }
}

function detectChanges(before: any, after: any): string[] {
  if (!before || !after) return []
  
  const changes: string[] = []
  const allKeys = new Set([...Object.keys(before), ...Object.keys(after)])
  
  allKeys.forEach(key => {
    if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) {
      changes.push(key)
    }
  })
  
  return changes
}

// Helper para pegar IP do request
export function getClientIP(request: Request): string | undefined {
  const forwardedFor = request.headers.get('x-forwarded-for')
  const realIP = request.headers.get('x-real-ip')
  
  if (forwardedFor) {
    return forwardedFor.split(',')[0].trim()
  }
  
  return realIP || undefined
}

// Helper para pegar User Agent
export function getUserAgent(request: Request): string | undefined {
  return request.headers.get('user-agent') || undefined
}
