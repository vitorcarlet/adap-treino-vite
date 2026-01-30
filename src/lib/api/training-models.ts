import type {
  TrainingModel,
  CreateTrainingModelRequest,
  UpdateTrainingModelRequest,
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
// TRAINING MODELS API
// ============================================

export const trainingModelsApi = {
  /**
   * GET /api/training-models
   * Lista todos os modelos de treino
   */
  getAll: (token?: string) =>
    apiClient<TrainingModel[]>('/api/training-models', { token }),

  /**
   * GET /api/training-models/{id}
   * Busca um modelo específico por ID
   */
  getById: (id: number, token?: string) =>
    apiClient<TrainingModel>(`/api/training-models/${id}`, { token }),

  /**
   * POST /api/training-models
   * Cria um novo modelo de treino
   */
  create: (data: CreateTrainingModelRequest, token?: string) =>
    apiClient<TrainingModel>('/api/training-models', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  /**
   * PUT /api/training-models/{id}
   * Atualiza um modelo de treino
   */
  update: (id: number, data: UpdateTrainingModelRequest, token?: string) =>
    apiClient<TrainingModel>(`/api/training-models/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
      token,
    }),

  /**
   * DELETE /api/training-models/{id}
   * Deleta um modelo de treino (soft delete)
   */
  delete: (id: number, token?: string) =>
    apiClient<{ success: boolean }>(`/api/training-models/${id}`, {
      method: 'DELETE',
      token,
    }),
}
