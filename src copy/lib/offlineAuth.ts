// Utilities to cache minimal auth info locally for offline gating (non-sensitive cache)
// Stores access token and expiration to decide if offline mode is allowed.

const STORAGE_KEY = 'offline-auth'

export type OfflineAuth = {
  accessToken: string
  exp: number // epoch seconds
  userId: string
  email?: string | null
}

function isBrowser() {
  return typeof window !== 'undefined'
}

function decodeJwtExp(token: string): number | null {
  try {
    const payload = JSON.parse(atob(token.split('.')[1] || ''))
    if (typeof payload?.exp === 'number') return payload.exp
    return null
  } catch {
    return null
  }
}

export function saveOfflineAuth(token: string, userId: string, email?: string | null) {
  if (!isBrowser()) return
  const exp = decodeJwtExp(token)
  if (!exp) return
  const data: OfflineAuth = { accessToken: token, exp, userId, email }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (err) {
    console.warn('Could not persist offline auth cache', err)
  }
}

export function loadOfflineAuth(): OfflineAuth | null {
  if (!isBrowser()) return null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as OfflineAuth
    if (!parsed?.exp || Date.now() / 1000 >= parsed.exp) {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }
    return parsed
  } catch (err) {
    console.warn('Could not read offline auth cache', err)
    return null
  }
}

export function clearOfflineAuth() {
  if (!isBrowser()) return
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (err) {
    console.warn('Could not clear offline auth cache', err)
  }
}
