import type {
  LoginRequest,
  LoginResponse,
  RefreshTokenResponse,
} from '@/types/api'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3333'

interface FetchOptions extends RequestInit {
  token?: string
}

async function apiClient<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const { token, ...fetchOptions } = options

  const headers = new Headers({
    'Content-Type': 'application/json',
    ...(fetchOptions.headers as Record<string, string>),
  })

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...fetchOptions,
    headers,
    credentials: 'include', // Para enviar cookies (refresh token)
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Erro desconhecido' }))
    throw new Error(error.error || `HTTP ${response.status}`)
  }

  return response.json()
}

// ============================================
// AUTH API
// ============================================

export const authApi = {
  /**
   * POST /api/auth/login
   * Autentica usuário e retorna access token + refresh token em cookie
   */
  login: (data: LoginRequest) =>
    apiClient<LoginResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  /**
   * POST /api/auth/refresh
   * Renova o access token usando refresh token do cookie
   */
  refresh: () =>
    apiClient<RefreshTokenResponse>('/api/auth/refresh', {
      method: 'POST',
    }),

  /**
   * PUT /api/auth/refresh
   * Gera um novo refresh token para a sessão atual
   */
  generateRefreshToken: (token: string) =>
    apiClient<{ ok: boolean }>('/api/auth/refresh', {
      method: 'PUT',
      token,
    }),

  /**
   * DELETE /api/auth/refresh
   * Revoga o refresh token (logout)
   */
  logout: () =>
    apiClient<{ ok: boolean }>('/api/auth/refresh', {
      method: 'DELETE',
    }),
}
