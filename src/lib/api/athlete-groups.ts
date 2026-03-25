import type {
  AthleteGroup,
  CreateAthleteGroupRequest,
  UpdateAthleteGroupRequest,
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

function extractPayload<T>(payload: T | { data: T }): T {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return payload.data
  }

  return payload
}

// ============================================
// ATHLETE GROUPS API
// ============================================

export const athleteGroupsApi = {
  /**
   * GET /api/athlete-groups
   * Lista todos os grupos de atletas
   */
  async getAll(token?: string) {
    const payload = await apiClient<AthleteGroup[] | { data: AthleteGroup[] }>(
      '/api/athlete-groups',
      { token }
    )

    return extractPayload(payload)
  },

  /**
   * POST /api/athlete-groups
   * Cria um novo grupo de atletas
   */
  async create(data: CreateAthleteGroupRequest, token?: string) {
    const payload = await apiClient<AthleteGroup | { data: AthleteGroup }>('/api/athlete-groups', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    })

    return extractPayload(payload)
  },

  /**
   * GET /api/athlete-groups/{id}
   * Busca um grupo específico por ID
   */
  async getById(id: number, token?: string) {
    const payload = await apiClient<AthleteGroup | { data: AthleteGroup }>(
      `/api/athlete-groups/${id}`,
      { token }
    )

    return extractPayload(payload)
  },

  /**
   * PUT /api/athlete-groups/{id}
   * Atualiza um grupo de atletas
   */
  async update(id: number, data: UpdateAthleteGroupRequest, token?: string) {
    const payload = await apiClient<AthleteGroup | { data: AthleteGroup }>(
      `/api/athlete-groups/${id}`,
      {
      method: 'PUT',
      body: JSON.stringify(data),
      token,
      }
    )

    return extractPayload(payload)
  },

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
