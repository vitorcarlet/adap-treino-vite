import type {
  Athlete,
  CreateAthleteRequest,
  UpdateAthleteRequest,
} from '@/types/api'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3333'

interface FetchOptions extends RequestInit {
  token?: string
}

async function apiClient<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const { token, ...fetchOptions } = options

  const isFormData = fetchOptions.body instanceof FormData

  const headers = new Headers({
    ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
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
// ATHLETES API
// ============================================

export interface GetAthletesParams {
  search?: string
  gender?: 'male' | 'female' | 'other' | 'all'
}

export const athletesApi = {
  /**
   * GET /api/athletes
   * Lista todos os atletas com filtros opcionais
   */
  getAll: (params?: GetAthletesParams, token?: string) => {
    const query = new URLSearchParams()
    if (params?.search) query.set('search', params.search)
    if (params?.gender) query.set('gender', params.gender)

    const queryString = query.toString()
    const endpoint = queryString ? `/api/athletes?${queryString}` : '/api/athletes'

    return apiClient<Athlete[]>(endpoint, { token })
  },

  /**
   * GET /api/athletes/{id}
   * Busca um atleta específico por ID
   */
  getById: (id: number, token?: string) =>
    apiClient<Athlete>(`/api/athletes/${id}`, { token }),

  /**
   * POST /api/athletes
   * Cria um novo atleta
   */
  create: (data: CreateAthleteRequest | FormData, token?: string) =>
    apiClient<Athlete>('/api/athletes', {
      method: 'POST',
      body: data instanceof FormData ? data : JSON.stringify(data),
      token,
    }),

  /**
   * PUT /api/athletes/{id}
   * Atualiza um atleta existente
   */
  update: (id: number, data: UpdateAthleteRequest | FormData, token?: string) =>
    apiClient<Athlete>(`/api/athletes/${id}`, {
      method: 'PUT',
      body: data instanceof FormData ? data : JSON.stringify(data),
      token,
    }),

  /**
   * DELETE /api/athletes/{id}
   * Deleta um atleta
   */
  delete: (id: number, token?: string) =>
    apiClient<{ success: boolean }>(`/api/athletes/${id}`, {
      method: 'DELETE',
      token,
    }),
}
