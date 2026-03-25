import type {
  CreateTrainingModelFieldBody,
  CreateTrainingModelRequest,
  ReorderTrainingModelFieldRequest,
  TrainingModel,
  TrainingModelField,
  TrainingModelSummary,
  UpdateTrainingModelFieldRequest,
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

  if (response.status === 204) {
    return undefined as T
  }

  const text = await response.text()
  return text ? (JSON.parse(text) as T) : (undefined as T)
}

function unwrapData<T>(payload: T | { data?: T }): T {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as { data?: T }).data as T
  }

  return payload as T
}

function normalizeField(payload: unknown): TrainingModelField {
  const raw = (payload ?? {}) as Record<string, unknown>
  const config =
    raw.config && typeof raw.config === 'object'
      ? (raw.config as Record<string, unknown>)
      : undefined

  return {
    id: String(raw.id ?? ''),
    key: typeof raw.key === 'string' ? raw.key : '',
    label: typeof raw.label === 'string' ? raw.label : '',
    fieldType:
      typeof raw.fieldType === 'string'
        ? (raw.fieldType as TrainingModelField['fieldType'])
        : 'text',
    unit: typeof raw.unit === 'string' ? raw.unit : null,
    sortOrder: typeof raw.sortOrder === 'number' ? raw.sortOrder : 0,
    isRequired:
      typeof raw.isRequired === 'boolean'
        ? raw.isRequired
        : Boolean(config?.isRequired),
    formType:
      raw.formType === 'athlete' || config?.formType === 'athlete'
        ? 'athlete'
        : 'general',
    parentId:
      raw.parentId === null || raw.parentId === undefined ? null : String(raw.parentId),
    config: config as TrainingModelField['config'],
  }
}

function normalizeModelSummary(payload: unknown): TrainingModelSummary {
  const raw = (payload ?? {}) as Record<string, unknown>
  const sport =
    raw.sport && typeof raw.sport === 'object'
      ? (raw.sport as TrainingModelSummary['sport'])
      : { id: 0, name: 'Sem esporte' }

  const rawFields = Array.isArray(raw.fields) ? raw.fields : []
  const normalizedFields = rawFields.map(normalizeField)

  return {
    id: typeof raw.id === 'number' ? raw.id : 0,
    name: typeof raw.name === 'string' ? raw.name : '',
    description: typeof raw.description === 'string' ? raw.description : null,
    sportId:
      typeof raw.sportId === 'number'
        ? raw.sportId
        : typeof sport.id === 'number'
          ? sport.id
          : 0,
    sport,
    fields: normalizedFields,
    _count:
      raw._count && typeof raw._count === 'object' && typeof (raw._count as { fields?: unknown }).fields === 'number'
        ? { fields: (raw._count as { fields: number }).fields }
        : undefined,
  }
}

function normalizeModel(payload: unknown): TrainingModel {
  const summary = normalizeModelSummary(payload)

  return {
    ...summary,
    fields: summary.fields ?? [],
  }
}

// ============================================
// TRAINING MODELS API
// ============================================

export const trainingModelsApi = {
  /**
   * GET /api/training-models
   * Lista todos os modelos de treino
   */
  async getAll(token?: string) {
    const response = await apiClient<unknown>('/api/training-models', { token })
    const payload = unwrapData<unknown[]>(response as unknown[] | { data?: unknown[] })

    if (!Array.isArray(payload)) return []

    return payload.map(normalizeModelSummary)
  },

  /**
   * GET /api/training-models/{id}
   * Busca um modelo específico por ID
   */
  async getById(id: number, token?: string) {
    const response = await apiClient<unknown>(`/api/training-models/${id}`, { token })
    return normalizeModel(unwrapData(response as unknown | { data?: unknown }))
  },

  /**
   * POST /api/training-models
   * Cria um novo modelo de treino
   */
  async create(data: CreateTrainingModelRequest, token?: string) {
    const response = await apiClient<unknown>('/api/training-models', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    })

    return normalizeModel(unwrapData(response as unknown | { data?: unknown }))
  },

  /**
   * PUT /api/training-models/{id}
   * Atualiza um modelo de treino
   */
  async update(id: number, data: UpdateTrainingModelRequest, token?: string) {
    const response = await apiClient<unknown>(`/api/training-models/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
      token,
    })

    return normalizeModel(unwrapData(response as unknown | { data?: unknown }))
  },

  /**
   * DELETE /api/training-models/{id}
   * Deleta um modelo de treino (soft delete)
   */
  delete: (id: number, token?: string) =>
    apiClient<{ success: boolean }>(`/api/training-models/${id}`, {
      method: 'DELETE',
      token,
    }),

  /**
   * POST /api/training-models/{modelId}/fields
   * Cria um campo; o modelo é identificado só pela URL (body sem trainingModelId).
   */
  async createField(modelId: number, data: CreateTrainingModelFieldBody, token?: string) {
    const response = await apiClient<unknown>(`/api/training-models/${modelId}/fields`, {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    })

    return normalizeField(unwrapData(response as unknown | { data?: unknown }))
  },

  /**
   * PATCH /api/training-models/{modelId}/fields/{fieldId}
   * Atualiza um campo existente
   */
  async updateField(
    trainingModelId: number,
    fieldId: number,
    data: UpdateTrainingModelFieldRequest,
    token?: string
  ) {
    const response = await apiClient<unknown>(
      `/api/training-models/${trainingModelId}/fields/${fieldId}`,
      {
        method: 'PATCH',
        body: JSON.stringify(data),
        token,
      }
    )

    return normalizeField(unwrapData(response as unknown | { data?: unknown }))
  },

  /**
   * DELETE /api/training-models/{modelId}/fields/{fieldId}
   * Deleta um campo do modelo
   */
  deleteField: (trainingModelId: number, fieldId: number, token?: string) =>
    apiClient<{ success: boolean }>(`/api/training-models/${trainingModelId}/fields/${fieldId}`, {
      method: 'DELETE',
      token,
    }),

  /**
   * POST /api/training-models/{id}/fields/reorder
   * Persiste a nova ordem dos campos
   */
  reorderFields: (
    trainingModelId: number,
    fields: ReorderTrainingModelFieldRequest[],
    token?: string
  ) =>
    apiClient<{ success: boolean }>(`/api/training-models/${trainingModelId}/fields/reorder`, {
      method: 'POST',
      body: JSON.stringify(fields),
      token,
    }),
}
