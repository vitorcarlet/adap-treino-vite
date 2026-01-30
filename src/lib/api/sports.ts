import type { Sport, CreateSportRequest, ApiSuccessResponse } from '@/types/api'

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
    credentials: 'include',
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Erro desconhecido' }))
    throw new Error(error.error || `HTTP ${response.status}`)
  }

  return response.json()
}

// ============================================
// SPORTS API
// ============================================

export const sportsApi = {
  /**
   * GET /api/sports
   * Lista todos os esportes disponíveis
   */
  getAll: (token?: string) =>
    apiClient<ApiSuccessResponse<Sport[]>>('/api/sports', { token }),

  /**
   * POST /api/sports
   * Cria um novo esporte
   */
  create: (data: CreateSportRequest, token?: string) =>
    apiClient<Sport>('/api/sports', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),
}
