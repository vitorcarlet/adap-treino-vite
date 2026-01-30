import type {
  AthleteGroup,
  CreateAthleteGroupRequest,
  UpdateAthleteGroupRequest,
  ApiSuccessResponse,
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
// ATHLETE GROUPS API
// ============================================

export const athleteGroupsApi = {
  /**
   * GET /api/athlete-groups
   * Lista todos os grupos de atletas
   */
  getAll: (token?: string) =>
    apiClient<ApiSuccessResponse<AthleteGroup[]>>('/api/athlete-groups', { token }),

  /**
   * POST /api/athlete-groups
   * Cria um novo grupo de atletas
   */
  create: (data: CreateAthleteGroupRequest, token?: string) =>
    apiClient<AthleteGroup>('/api/athlete-groups', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  /**
   * GET /api/athlete-groups/{id}
   * Busca um grupo específico por ID
   */
  getById: (id: number, token?: string) =>
    apiClient<AthleteGroup>(`/api/athlete-groups/${id}`, { token }),

  /**
   * PUT /api/athlete-groups/{id}
   * Atualiza um grupo de atletas
   */
  update: (id: number, data: UpdateAthleteGroupRequest, token?: string) =>
    apiClient<AthleteGroup>(`/api/athlete-groups/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
      token,
    }),

  /**
   * DELETE /api/athlete-groups/{id}
   * Deleta um grupo de atletas
   */
  delete: (id: number, token?: string) =>
    apiClient<{ success: boolean }>(`/api/athlete-groups/${id}`, {
      method: 'DELETE',
      token,
    }),
}
