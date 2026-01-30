import type {
  Goal,
  CreateGoalRequest,
  UpdateGoalRequest,
  AddGoalProgressRequest,
  UpdateGoalStatusRequest,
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
// GOALS API
// ============================================

export const goalsApi = {
  /**
   * GET /api/athletes/{id}/goals
   * Lista todas as metas de um atleta
   */
  getByAthleteId: (athleteId: number, token?: string) =>
    apiClient<Goal[]>(`/api/athletes/${athleteId}/goals`, { token }),

  /**
   * POST /api/athletes/{id}/goals
   * Cria uma nova meta para um atleta
   */
  create: (athleteId: number, data: CreateGoalRequest, token?: string) =>
    apiClient<Goal>(`/api/athletes/${athleteId}/goals`, {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  /**
   * GET /api/athletes/{id}/goals/{goalId}
   * Busca uma meta específica
   */
  getById: (athleteId: number, goalId: number, token?: string) =>
    apiClient<Goal>(`/api/athletes/${athleteId}/goals/${goalId}`, { token }),

  /**
   * PATCH /api/athletes/{id}/goals/{goalId}
   * Atualiza uma meta
   */
  update: (athleteId: number, goalId: number, data: UpdateGoalRequest, token?: string) =>
    apiClient<Goal>(`/api/athletes/${athleteId}/goals/${goalId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
      token,
    }),

  /**
   * DELETE /api/athletes/{id}/goals/{goalId}
   * Deleta uma meta
   */
  delete: (athleteId: number, goalId: number, token?: string) =>
    apiClient<{ success: boolean }>(`/api/athletes/${athleteId}/goals/${goalId}`, {
      method: 'DELETE',
      token,
    }),

  /**
   * POST /api/goals/{goalId}/progress
   * Adiciona progresso a uma meta
   */
  addProgress: (goalId: number, data: AddGoalProgressRequest, token?: string) =>
    apiClient<{ success: boolean }>(`/api/goals/${goalId}/progress`, {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  /**
   * PATCH /api/goals/{goalId}/status
   * Atualiza o status de uma meta
   */
  updateStatus: (goalId: number, data: UpdateGoalStatusRequest, token?: string) =>
    apiClient<{ success: boolean }>(`/api/goals/${goalId}/status`, {
      method: 'PATCH',
      body: JSON.stringify(data),
      token,
    }),
}
