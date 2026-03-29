/**
 * Limite de tentativas de login por IP + email (memória do processo).
 * Em várias instâncias serverless cada uma tem seu próprio contador;
 * para produção multi-instância, use Redis/Upstash e a mesma interface.
 */

type Bucket = { count: number; resetAt: number }

const store = new Map<string, Bucket>()

function maxAttempts(): number {
  const n = Number(process.env.LOGIN_MAX_ATTEMPTS)
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 5
}

function windowMs(): number {
  const n = Number(process.env.LOGIN_RATE_LIMIT_WINDOW_MS)
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 15 * 60 * 1000
}

function pruneExpired() {
  if (store.size < 2000) return
  const now = Date.now()
  for (const [k, v] of store) {
    if (now > v.resetAt) store.delete(k)
  }
}

export function loginRateLimitKey(ip: string, email: string): string {
  return `${ip}|${email.toLowerCase().trim()}`
}

export function assertLoginAllowed(
  key: string
): { ok: true } | { ok: false; retryAfterSec: number } {
  pruneExpired()
  const now = Date.now()
  const bucket = store.get(key)
  const limit = maxAttempts()
  if (!bucket || now > bucket.resetAt) {
    return { ok: true }
  }
  if (bucket.count >= limit) {
    return {
      ok: false,
      retryAfterSec: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    }
  }
  return { ok: true }
}

export function recordLoginFailure(key: string): void {
  pruneExpired()
  const now = Date.now()
  const w = windowMs()
  let bucket = store.get(key)
  if (!bucket || now > bucket.resetAt) {
    bucket = { count: 1, resetAt: now + w }
  } else {
    bucket.count += 1
  }
  store.set(key, bucket)
}

export function clearLoginFailures(key: string): void {
  store.delete(key)
}
