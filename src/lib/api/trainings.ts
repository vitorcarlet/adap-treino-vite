import type {
  Training,
  CreateTrainingRequest,
  UpdateTrainingRequest,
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
    credentials: 'include',
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Erro desconhecido' }))
    throw new Error(error.error || `HTTP ${response.status}`)
  }

  return response.json()
}

// ============================================
// TRAININGS API
// ============================================

export const trainingsApi = {
  /**
   * GET /api/trainings
   * Lista todos os treinos
   */
  getAll: (token?: string) =>
    apiClient<Training[]>('/api/trainings', { token }),

  /**
   * GET /api/trainings/{id}
   * Busca um treino específico por ID
   */
  getById: (id: number, token?: string) =>
    apiClient<Training>(`/api/trainings/${id}`, { token }),

  /**
   * POST /api/trainings
   * Cria um novo treino
   */
  create: (data: CreateTrainingRequest, token?: string) =>
    apiClient<Training>('/api/trainings', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  /**
   * PUT /api/trainings/{id}
   * Atualiza um treino
   */
  update: (id: number, data: UpdateTrainingRequest, token?: string) =>
    apiClient<Training>(`/api/trainings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
      token,
    }),

  /**
   * DELETE /api/trainings/{id}
   * Deleta um treino
   */
  delete: (id: number, token?: string) =>
    apiClient<{ success: boolean }>(`/api/trainings/${id}`, {
      method: 'DELETE',
      token,
    }),
}
