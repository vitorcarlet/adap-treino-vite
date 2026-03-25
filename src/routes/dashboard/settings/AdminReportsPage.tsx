import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { InputDate } from '@/components/ui/input-date'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAuth } from '@/hooks/useAuth'
import { AdminReportRequestError, adminReportsApi } from '@/lib/api/admin-reports'
import type {
  AdminGoalsReportJson,
  AdminPersonalRecordsReportJson,
  AdminReportResource,
  AdminTrainingsReportJson,
} from '@/types/api'
import { ArrowLeft, Download, FileSpreadsheet, FileText, Loader2, RefreshCw } from 'lucide-react'
import type { ReactNode } from 'react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

function defaultRangeHint() {
  return 'Se vazio, a API usa os ultimos 30 dias.'
}

function cellValue(v: unknown): string {
  if (v === null || v === undefined) return '—'
  if (typeof v === 'object') return JSON.stringify(v)
  return String(v)
}

/** ISO ou timestamp → data/hora legível (pt-BR) */
function formatReportDate(value: unknown): string {
  if (value === null || value === undefined) return '—'
  if (typeof value !== 'string' && typeof value !== 'number') return cellValue(value)
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return String(value)
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** Lista de participantes → só nomes, separados por vírgula */
function formatParticipants(value: unknown): string {
  if (value === null || value === undefined) return '—'
  if (!Array.isArray(value)) return cellValue(value)
  const names = value
    .map((p) => {
      if (typeof p === 'string') return p.trim()
      if (p && typeof p === 'object' && p !== null && 'name' in p) {
        const n = (p as { name: unknown }).name
        return typeof n === 'string' ? n.trim() : null
      }
      return null
    })
    .filter((n): n is string => Boolean(n && n.length > 0))
  return names.length > 0 ? names.join(', ') : '—'
}

/** Segundos totais → HH:MM:SS (inclui segundos para não confundir ex. 90s com “1 minuto cheio”) */
function formatDurationSeconds(value: unknown): string {
  if (value === null || value === undefined) return '—'
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n) || n < 0) return cellValue(value)
  const total = Math.floor(n)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function formatReportCell(columnKey: string, value: unknown): string {
  switch (columnKey) {
    case 'date':
      return formatReportDate(value)
    case 'participants':
      return formatParticipants(value)
    case 'duration':
      return formatDurationSeconds(value)
    default:
      return cellValue(value)
  }
}

function ReportPreviewTable({ rows }: { rows: unknown[] }) {
  if (rows.length === 0) {
    return <p className="text-sm text-muted-foreground">Nenhum registro no periodo.</p>
  }
  const first = rows[0]
  if (typeof first !== 'object' || first === null) {
    return (
      <pre className="max-h-96 overflow-auto rounded-lg bg-muted/50 p-3 text-xs">{JSON.stringify(rows, null, 2)}</pre>
    )
  }
  const keys = Object.keys(first as object)
  return (
    <div className="max-h-[min(60vh,480px)] overflow-auto rounded-xl border border-border">
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead className="sticky top-0 bg-muted/80 backdrop-blur">
          <tr>
            {keys.map((k) => (
              <th key={k} className="border-b border-border px-3 py-2 text-left font-semibold">
                {k}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => {
            const r = row as Record<string, unknown>
            return (
              <tr key={i} className="border-b border-border/60 odd:bg-background even:bg-muted/20">
                {keys.map((k) => (
                  <td key={k} className="max-w-[280px] truncate px-3 py-2 align-top text-muted-foreground">
                    <span className="text-foreground">{formatReportCell(k, r[k])}</span>
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function MetaBlock({
  meta,
  extra,
}: {
  meta: { generatedAt: string; from: string; to: string }
  extra?: ReactNode
}) {
  return (
    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
      <span>
        Gerado: <strong className="text-foreground">{new Date(meta.generatedAt).toLocaleString('pt-BR')}</strong>
      </span>
      <span>
        De: <strong className="text-foreground">{new Date(meta.from).toLocaleString('pt-BR')}</strong>
      </span>
      <span>
        Ate: <strong className="text-foreground">{new Date(meta.to).toLocaleString('pt-BR')}</strong>
      </span>
      {extra}
    </div>
  )
}

export default function AdminReportsPage() {
  const navigate = useNavigate()
  const { isAdmin, isLoading: authLoading } = useAuth()

  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [athleteIdStr, setAthleteIdStr] = useState('')

  const baseQuery = useMemo(() => {
    const q: { from?: string; to?: string } = {}
    if (from.trim()) q.from = from.trim()
    if (to.trim()) q.to = to.trim()
    return q
  }, [from, to])

  const goalsQuery = useMemo(() => {
    const q = { ...baseQuery }
    const n = Number(athleteIdStr.trim())
    if (athleteIdStr.trim() !== '' && Number.isFinite(n)) {
      Object.assign(q, { athleteId: n })
    }
    return q
  }, [baseQuery, athleteIdStr])

  const [tab, setTab] = useState<AdminReportResource>('trainings')

  const [trainingsData, setTrainingsData] = useState<AdminTrainingsReportJson | null>(null)
  const [goalsData, setGoalsData] = useState<AdminGoalsReportJson | null>(null)
  const [recordsData, setRecordsData] = useState<AdminPersonalRecordsReportJson | null>(null)

  const [loadingJson, setLoadingJson] = useState(false)
  const [loadingExport, setLoadingExport] = useState<'csv' | 'pdf' | null>(null)

  function validateRange(): boolean {
    if (from.trim() && to.trim()) {
      const a = new Date(from).getTime()
      const b = new Date(to).getTime()
      if (Number.isFinite(a) && Number.isFinite(b) && a > b) {
        toast.error('Data inicial deve ser anterior ou igual a data final.')
        return false
      }
    }
    return true
  }

  async function handleLoadJson() {
    if (!validateRange()) return
    setLoadingJson(true)
    try {
      if (tab === 'trainings') {
        const data = await adminReportsApi.fetchTrainingsJson(baseQuery)
        setTrainingsData(data)
        toast.success('Relatorio de treinos carregado.')
      } else if (tab === 'goals') {
        const data = await adminReportsApi.fetchGoalsJson(goalsQuery)
        setGoalsData(data)
        toast.success('Relatorio de metas carregado.')
      } else {
        const data = await adminReportsApi.fetchPersonalRecordsJson(baseQuery)
        setRecordsData(data)
        toast.success('Relatorio de recordes carregado.')
      }
    } catch (e) {
      if (e instanceof AdminReportRequestError) {
        if (e.status === 401) {
          toast.error('Sessao expirada.')
          navigate('/login')
          return
        }
        if (e.status === 403) {
          toast.error('Apenas administradores podem aceder a estes relatorios.')
          return
        }
      }
      const msg = e instanceof Error ? e.message : 'Erro ao carregar relatorio.'
      toast.error(msg)
    } finally {
      setLoadingJson(false)
    }
  }

  async function handleExport(format: 'csv' | 'pdf') {
    if (!validateRange()) return
    setLoadingExport(format)
    try {
      const q = tab === 'goals' ? goalsQuery : baseQuery
      await adminReportsApi.downloadReport(tab, format, q)
      toast.success(format === 'csv' ? 'CSV descarregado.' : 'PDF descarregado.')
    } catch (e) {
      if (e instanceof AdminReportRequestError) {
        if (e.status === 401) {
          toast.error('Sessao expirada.')
          navigate('/login')
          return
        }
        if (e.status === 403) {
          toast.error('Sem permissao para exportar.')
          return
        }
      }
      const msg = e instanceof Error ? e.message : 'Erro na exportacao.'
      toast.error(msg)
    } finally {
      setLoadingExport(null)
    }
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-border bg-background px-4 py-4">
          <Button type="button" variant="ghost" size="icon" onClick={() => navigate('/dashboard/settings')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">Relatorios</h1>
        </header>
        <div className="mx-auto max-w-lg p-4">
          <Card className="rounded-2xl border-amber-500/40 bg-amber-500/5">
            <CardContent className="p-6 text-sm text-foreground">
              <p className="font-semibold">Acesso restrito</p>
              <p className="mt-2 text-muted-foreground">
                Apenas utilizadores com perfil de administrador podem ver relatorios. Se precisa de acesso, contacte
                o suporte.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-28">
      <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-border bg-background px-4 py-4">
        <Button type="button" variant="ghost" size="icon" onClick={() => navigate('/dashboard/settings')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-xl font-bold">Relatorios (admin)</h1>
          <p className="text-xs text-muted-foreground">Dados gerados no servidor · JSON, CSV ou PDF</p>
        </div>
      </header>

      <div className="mx-auto max-w-4xl space-y-6 p-4">
        <Card className="rounded-2xl">
          <CardContent className="space-y-4 p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <InputDate
                  mode="datetime"
                  label="De (opcional)"
                  value={from}
                  onChange={setFrom}
                />
              </div>
              <div className="space-y-2">
                <InputDate mode="datetime" label="Ate (opcional)" value={to} onChange={setTo} />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">{defaultRangeHint()}</p>

            <Tabs value={tab} onValueChange={(v) => setTab(v as AdminReportResource)}>
              <TabsList variant="line" className="w-full justify-start">
                <TabsTrigger value="trainings">Treinos</TabsTrigger>
                <TabsTrigger value="goals">Metas</TabsTrigger>
                <TabsTrigger value="personal-records">Recordes</TabsTrigger>
              </TabsList>

              <TabsContent value="trainings" className="mt-4" />
              <TabsContent value="goals" className="mt-4 space-y-3">
                <div className="space-y-2">
                  <label className="text-sm font-medium">ID do atleta (opcional)</label>
                  <Input
                    inputMode="numeric"
                    placeholder="Ex.: 5"
                    value={athleteIdStr}
                    onChange={(e) => setAthleteIdStr(e.target.value)}
                    className="max-w-xs rounded-xl"
                  />
                  <p className="text-xs text-muted-foreground">Filtra metas por atleta. Periodo: data de criacao da meta.</p>
                </div>
              </TabsContent>
              <TabsContent value="personal-records" className="mt-4" />
            </Tabs>

            <div className="flex flex-wrap gap-2 pt-2">
              <Button type="button" onClick={() => void handleLoadJson()} disabled={loadingJson}>
                {loadingJson ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
                Carregar dados
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => void handleExport('csv')}
                disabled={loadingExport !== null}
              >
                {loadingExport === 'csv' ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <FileSpreadsheet className="mr-2 h-4 w-4" />
                )}
                CSV
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => void handleExport('pdf')}
                disabled={loadingExport !== null}
              >
                {loadingExport === 'pdf' ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <FileText className="mr-2 h-4 w-4" />
                )}
                PDF
              </Button>
            </div>
          </CardContent>
        </Card>

        {trainingsData && tab === 'trainings' ? (
          <Card className="rounded-2xl">
            <CardContent className="space-y-3 p-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">Treinos</h2>
                <span className="text-sm text-muted-foreground">{trainingsData.data.length} registo(s)</span>
              </div>
              <MetaBlock meta={trainingsData} />
              <ReportPreviewTable rows={trainingsData.data} />
            </CardContent>
          </Card>
        ) : null}

        {goalsData && tab === 'goals' ? (
          <Card className="rounded-2xl">
            <CardContent className="space-y-3 p-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">Metas</h2>
                <span className="text-sm text-muted-foreground">{goalsData.data.length} registo(s)</span>
              </div>
              <MetaBlock
                meta={goalsData}
                extra={
                  goalsData.athleteIdFilter != null ? (
                    <span>
                      Atleta filtrado: <strong className="text-foreground">#{goalsData.athleteIdFilter}</strong>
                    </span>
                  ) : null
                }
              />
              <ReportPreviewTable rows={goalsData.data} />
            </CardContent>
          </Card>
        ) : null}

        {recordsData && tab === 'personal-records' ? (
          <Card className="rounded-2xl">
            <CardContent className="space-y-3 p-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">Recordes pessoais</h2>
                <span className="text-sm text-muted-foreground">{recordsData.data.length} registo(s)</span>
              </div>
              <MetaBlock meta={recordsData} />
              <ReportPreviewTable rows={recordsData.data} />
            </CardContent>
          </Card>
        ) : null}

        <p className="text-center text-xs text-muted-foreground">
          <Download className="inline-block h-3 w-3 align-middle" /> Exportacoes usam o mesmo periodo e filtros acima.
        </p>
      </div>
    </div>
  )
}
