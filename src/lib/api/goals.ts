import type {
  AddGoalProgressRequest,
  CreateGoalRequest,
  CreatePersonalRecordRequest,
  Goal,
  GoalDetail,
  GoalHistoryEntry,
  GoalProgressHistoryRecord,
  GoalsDashboardResponse,
  PersonalRecordSummary,
  UpdateGoalProgressHistoryRequest,
  UpdateGoalStatusRequest,
  UpdateGoalRequest,
  UpdatePersonalRecordRequest,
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

  if (response.status === 204) {
    return {} as T
  }

  return response.json() as Promise<T>
}

/** Entrada de progresso como o backend costuma enviar (GET meta) */
type ApiGoalProgressRow = {
  id: number
  currentValue?: number
  value?: number
  notes?: string | null
  date?: string
  dateRecorded?: string
}

/**
 * Backend pode enviar `goalHistory` / `progressEntries` com `currentValue` em vez de `history` com `value`.
 * A UI (`GoalDetailsDialog`) usa apenas `history`.
 */
function normalizeGoalDetail(raw: GoalDetail & {
  goalHistory?: ApiGoalProgressRow[]
  progressEntries?: ApiGoalProgressRow[]
}): GoalDetail {
  if (raw.history?.length) {
    return raw
  }

  const rows = raw.goalHistory?.length ? raw.goalHistory : (raw.progressEntries ?? [])
  const history: GoalHistoryEntry[] = rows.map((e) => ({
    id: e.id,
    value: e.currentValue ?? e.value ?? 0,
    notes: e.notes,
    date: e.date ?? e.dateRecorded ?? '',
  }))

  return { ...raw, history }
}

// ============================================
// GOALS API
// ============================================

export const goalsApi = {
  /**
   * GET /api/athletes/{id}/goals
   * Busca o dashboard agregado de metas/recordes do atleta
   *
   * Se o backend devolver um array de metas (legado), normaliza para {@link GoalsDashboardResponse}
   * para a UI usar `activeGoals`.
   */
  getDashboard: async (athleteId: number, token?: string): Promise<GoalsDashboardResponse> => {
    const path = `/api/athletes/${athleteId}/goals`
    const raw = await apiClient<GoalsDashboardResponse | Goal[]>(path, { token })

    if (Array.isArray(raw)) {
      return {
        athlete: { id: athleteId, name: '' },
        activeGoals: raw,
        history: [],
        personalRecords: [],
      }
    }

    return raw
  },

  /**
   * Alias temporario para compatibilidade com fluxos antigos
   */
  getByAthleteId: (athleteId: number, token?: string) => goalsApi.getDashboard(athleteId, token),

  /**
   * GET /api/athletes/{id}/goals/completed
   * Metas com status "completed" (formato enriquecido), mais recentes primeiro.
   */
  getCompletedGoals: async (athleteId: number, token?: string): Promise<Goal[]> => {
    const raw = await apiClient<unknown>(`/api/athletes/${athleteId}/goals/completed`, { token })
    if (Array.isArray(raw)) return raw as Goal[]
    if (raw && typeof raw === 'object' && 'data' in raw && Array.isArray((raw as { data: unknown }).data)) {
      return (raw as { data: Goal[] }).data
    }
    return []
  },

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
  getById: async (athleteId: number, goalId: number, token?: string) => {
    const raw = await apiClient<
      GoalDetail & { goalHistory?: ApiGoalProgressRow[]; progressEntries?: ApiGoalProgressRow[] }
    >(`/api/athletes/${athleteId}/goals/${goalId}`, { token })
    return normalizeGoalDetail(raw)
  },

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
   * PATCH /api/goals/{goalId}/progress/{historyId}
   * Atualiza data/observação de um registro em goalHistory
   */
  updateProgressHistory: (
    goalId: number,
    historyId: number,
    data: UpdateGoalProgressHistoryRequest,
    token?: string
  ) =>
    apiClient<GoalProgressHistoryRecord>(`/api/goals/${goalId}/progress/${historyId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
      token,
    }),

  /**
   * PATCH /api/athletes/{athleteId}/goals/{goalId}/progress/{historyId}
   * Igual a updateProgressHistory, mas valida que a meta pertence ao atleta
   */
  updateProgressHistoryForAthlete: (
    athleteId: number,
    goalId: number,
    historyId: number,
    data: UpdateGoalProgressHistoryRequest,
    token?: string
  ) =>
    apiClient<GoalProgressHistoryRecord>(
      `/api/athletes/${athleteId}/goals/${goalId}/progress/${historyId}`,
      {
        method: 'PATCH',
        body: JSON.stringify(data),
        token,
      }
    ),

  /**
   * PATCH /api/goals/{goalId}/status
   * Atualiza o status; resposta = meta completa (com histórico), não só { success }.
   */
  updateStatus: async (goalId: number, data: UpdateGoalStatusRequest, token?: string) => {
    const raw = await apiClient<
      GoalDetail & { goalHistory?: ApiGoalProgressRow[]; progressEntries?: ApiGoalProgressRow[] }
    >(`/api/goals/${goalId}/status`, {
      method: 'PATCH',
      body: JSON.stringify(data),
      token,
    })
    return normalizeGoalDetail(raw)
  },
}

export const personalRecordsApi = {
  /**
   * GET /api/athletes/{id}/personal-records
   * Lista recordes pessoais do atleta
   */
  getByAthleteId: (athleteId: number, token?: string) =>
    apiClient<PersonalRecordSummary[]>(`/api/athletes/${athleteId}/personal-records`, { token }),

  /**
   * POST /api/athletes/{id}/personal-records
   * Cria um novo recorde pessoal
   */
  create: (athleteId: number, data: CreatePersonalRecordRequest, token?: string) =>
    apiClient<PersonalRecordSummary>(`/api/athletes/${athleteId}/personal-records`, {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  /**
   * PATCH /api/athletes/{id}/personal-records/{recordId}
   * Atualiza um recorde pessoal
   */
  update: (
    athleteId: number,
    recordId: number,
    data: UpdatePersonalRecordRequest,
    token?: string
  ) =>
    apiClient<PersonalRecordSummary>(`/api/athletes/${athleteId}/personal-records/${recordId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
      token,
    }),

  /**
   * DELETE /api/athletes/{id}/personal-records/{recordId}
   * Deleta um recorde pessoal
   */
  delete: (athleteId: number, recordId: number, token?: string) =>
    apiClient<{ success: boolean }>(`/api/athletes/${athleteId}/personal-records/${recordId}`, {
      method: 'DELETE',
      token,
    }),
}
