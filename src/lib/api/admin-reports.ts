import type {
  AdminGoalsReportJson,
  AdminPersonalRecordsReportJson,
  AdminReportQueryParams,
  AdminReportResource,
  AdminTrainingsReportJson,
} from '@/types/api'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3333'

export class AdminReportRequestError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'AdminReportRequestError'
    this.status = status
  }
}

function authHeaders(): HeadersInit {
  const token = typeof localStorage !== 'undefined' ? localStorage.getItem('bearer_token') : null
  const headers: Record<string, string> = {}
  if (token) headers.Authorization = `Bearer ${token}`
  return headers
}

async function parseErrorBody(res: Response): Promise<string> {
  const err = await res.json().catch(() => ({ error: res.statusText }))
  return (err as { error?: string }).error ?? res.statusText
}

/**
 * Monta query string para `/api/admin/reports/*`.
 */
export function buildReportQuery(params: AdminReportQueryParams): string {
  const q = new URLSearchParams()
  if (params.from) q.set('from', params.from)
  if (params.to) q.set('to', params.to)
  if (params.format && params.format !== 'json') q.set('format', params.format)
  if (params.athleteId != null && Number.isFinite(params.athleteId)) {
    q.set('athleteId', String(params.athleteId))
  }
  const s = q.toString()
  return s ? `?${s}` : ''
}

function reportUrl(path: AdminReportResource, query: AdminReportQueryParams): string {
  return `${API_URL}/api/admin/reports/${path}${buildReportQuery(query)}`
}

async function fetchReport(
  path: AdminReportResource,
  query: AdminReportQueryParams,
  init?: RequestInit
): Promise<Response> {
  return fetch(reportUrl(path, query), {
    ...init,
    credentials: 'include',
    headers: {
      ...authHeaders(),
      ...(init?.headers as Record<string, string>),
    },
  })
}

export const adminReportsApi = {
  async fetchTrainingsJson(params: Omit<AdminReportQueryParams, 'format'> = {}): Promise<AdminTrainingsReportJson> {
    const res = await fetchReport('trainings', { ...params, format: 'json' })
    if (!res.ok) {
      throw new AdminReportRequestError(await parseErrorBody(res), res.status)
    }
    return res.json() as Promise<AdminTrainingsReportJson>
  },

  async fetchGoalsJson(params: Omit<AdminReportQueryParams, 'format'> = {}): Promise<AdminGoalsReportJson> {
    const res = await fetchReport('goals', { ...params, format: 'json' })
    if (!res.ok) {
      throw new AdminReportRequestError(await parseErrorBody(res), res.status)
    }
    return res.json() as Promise<AdminGoalsReportJson>
  },

  async fetchPersonalRecordsJson(
    params: Omit<AdminReportQueryParams, 'format'> = {}
  ): Promise<AdminPersonalRecordsReportJson> {
    const res = await fetchReport('personal-records', { ...params, format: 'json' })
    if (!res.ok) {
      throw new AdminReportRequestError(await parseErrorBody(res), res.status)
    }
    return res.json() as Promise<AdminPersonalRecordsReportJson>
  },

  /**
   * CSV ou PDF: corpo em blob; cabeçalho Content-Disposition com nome do ficheiro.
   */
  async downloadReport(
    path: AdminReportResource,
    format: 'csv' | 'pdf',
    params: Omit<AdminReportQueryParams, 'format'> = {}
  ): Promise<void> {
    const res = await fetchReport(path, { ...params, format })
    if (res.status === 401) {
      throw new AdminReportRequestError('Nao autenticado', 401)
    }
    if (res.status === 403) {
      throw new AdminReportRequestError('Apenas administradores', 403)
    }
    if (!res.ok) {
      throw new AdminReportRequestError(await parseErrorBody(res), res.status)
    }

    const blob = await res.blob()
    const dispo = res.headers.get('Content-Disposition')
    const match = dispo?.match(/filename="([^"]+)"/)
    const filename = match?.[1] ?? `relatorio.${format === 'csv' ? 'csv' : 'pdf'}`

    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = filename
    a.click()
    URL.revokeObjectURL(a.href)
  },
}
