import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { GoalDetail, GoalHistoryEntry } from '@/types/api'
import {
  formatDate,
  formatDisplayValue,
  formatShortDate,
  formatValueByUnit,
  getGoalStatusLabel,
} from '@/utils/goalFormatters'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Check, Pencil, Trash2, X } from 'lucide-react'

interface GoalDetailsDialogProps {
  goal?: GoalDetail | null
  open: boolean
  loading: boolean
  onOpenChange: (open: boolean) => void
  onEdit: () => void
  onDelete: () => void
  onUpdateProgress: () => void
  onMarkAsCompleted: () => Promise<void> | void
  /** Editar data/observacao de um registro do goalHistory (PATCH progress/historyId) */
  onEditHistoryEntry?: (entry: GoalHistoryEntry) => void
}

function getStatusBadgeClassName(status: GoalDetail['status']) {
  switch (status) {
    case 'completed':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
    case 'expired':
      return 'bg-red-500/15 text-red-300 border-red-500/30'
    default:
      return 'bg-sky-500/15 text-sky-300 border-sky-500/30'
  }
}

function getYAxisDomain(goal: GoalDetail | null | undefined): [number, number] {
  if (!goal) return [0, 100]

  const startValue = goal.startValue ?? 0
  const targetValue = goal.targetValue
  const historyValues = goal.history.map((entry) => entry.value)
  const values = [startValue, targetValue, ...historyValues]
  const minValue = Math.min(...values)
  const maxValue = Math.max(...values)
  const range = Math.max(maxValue - minValue, 1)
  const padding = range * 0.1

  return [Math.floor(minValue - padding), Math.ceil(maxValue + padding)]
}

export function GoalDetailsDialog({
  goal,
  open,
  loading,
  onOpenChange,
  onEdit,
  onDelete,
  onUpdateProgress,
  onMarkAsCompleted,
  onEditHistoryEntry,
}: GoalDetailsDialogProps) {
  const chartData = [...(goal?.history ?? [])]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map((entry) => ({
      label: formatShortDate(entry.date),
      value: entry.value,
    }))

  const historyDescending = [...(goal?.history ?? [])].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  )

  const currentValue = goal?.currentValue ?? goal?.startValue ?? 0

  return (
    <BaseDialog.Root open={open} onOpenChange={onOpenChange}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" />
        <BaseDialog.Popup className="fixed inset-0 z-50 flex h-screen w-screen flex-col bg-background text-foreground outline-none">
          <header className="border-b border-border px-4 py-4">
            <div className="mx-auto flex max-w-4xl items-center gap-3">
              <BaseDialog.Close className="rounded-full p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground" aria-label="Fechar">
                <X className="h-5 w-5" />
              </BaseDialog.Close>
              <div className="min-w-0 flex-1">
                <BaseDialog.Title className="truncate text-xl font-semibold">Historico</BaseDialog.Title>
                {goal ? (
                  <BaseDialog.Description className="text-sm text-muted-foreground">
                    {goal.title}
                  </BaseDialog.Description>
                ) : null}
              </div>
              <div className="hidden items-center gap-2 sm:flex">
                <button
                  type="button"
                  onClick={onDelete}
                  disabled={!goal}
                  className="rounded-full p-2 text-red-500 transition hover:bg-red-500/10 disabled:opacity-50"
                  aria-label="Excluir meta"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onEdit}
                  disabled={!goal}
                  className="rounded-full p-2 text-blue-600 transition hover:bg-blue-500/10 disabled:opacity-50 dark:text-blue-400"
                  aria-label="Editar meta"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                {goal?.status === 'active' ? (
                  <Button type="button" onClick={() => void onMarkAsCompleted()}>
                    <Check className="mr-2 h-4 w-4" />
                    Concluir
                  </Button>
                ) : null}
              </div>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto pb-32">
            <div className="mx-auto flex max-w-4xl flex-col gap-5 px-4 py-5">
              {loading ? (
                <Card className="rounded-3xl">
                  <CardContent className="p-6 text-sm text-muted-foreground">
                    Carregando dados da meta...
                  </CardContent>
                </Card>
              ) : null}

              {!loading && goal ? (
                <>
                  <Card className="rounded-3xl">
                    <CardContent className="space-y-4 p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-2xl font-bold text-foreground">{goal.title}</p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            Alvo ate {formatDate(goal.targetDate)}
                          </p>
                        </div>
                        <Badge className={cn('border', getStatusBadgeClassName(goal.status))}>
                          {getGoalStatusLabel(goal.status)}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
                        <div>
                          <p className="text-xs uppercase tracking-wide text-muted-foreground">Inicial</p>
                          <p className="font-semibold text-foreground">
                            {formatDisplayValue(goal.startValue ?? 0, goal.unit)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-wide text-muted-foreground">Meta</p>
                          <p className="font-semibold text-foreground">
                            {formatDisplayValue(goal.targetValue, goal.unit)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-wide text-muted-foreground">Atual</p>
                          <p className="font-semibold text-foreground">
                            {formatDisplayValue(currentValue, goal.unit)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-wide text-muted-foreground">Progresso</p>
                          <p className="font-semibold text-foreground">
                            {Math.round(goal.progressPercentage)}%
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {goal.strategyNotes ? (
                    <Card className="rounded-3xl">
                      <CardContent className="space-y-2 p-5">
                        <p className="text-xl font-semibold text-foreground">Estrategia</p>
                        <p className="text-sm leading-6 text-muted-foreground">{goal.strategyNotes}</p>
                      </CardContent>
                    </Card>
                  ) : null}

                  <Card className="rounded-3xl">
                    <CardContent className="space-y-3 p-5">
                      <p className="text-xl font-semibold text-foreground">Evolucao</p>
                      {chartData.length >= 2 ? (
                        <div className="h-64 w-full">
                          <ResponsiveContainer>
                            <LineChart data={chartData} margin={{ left: 8, right: 8, top: 12, bottom: 4 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.3)" />
                              <XAxis dataKey="label" tickLine={false} axisLine={false} />
                              <YAxis
                                tickLine={false}
                                axisLine={false}
                                width={48}
                                domain={getYAxisDomain(goal)}
                                tickFormatter={(value) => formatValueByUnit(value, goal.unit)}
                              />
                              <Tooltip
                                formatter={(value) =>
                                  `${formatValueByUnit(Number(value ?? 0), goal.unit)} ${goal.unit}`
                                }
                              />
                              <Line
                                type="monotone"
                                dataKey="value"
                                stroke="#f97316"
                                strokeWidth={3}
                                dot={{ r: 4 }}
                                activeDot={{ r: 6 }}
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">
                          Cadastre pelo menos duas atualizacoes para visualizar o grafico.
                        </p>
                      )}
                    </CardContent>
                  </Card>

                  <section className="space-y-3">
                    <p className="text-xl font-semibold text-foreground">Historico de atualizacoes</p>

                    {historyDescending.length === 0 ? (
                      <Card className="rounded-3xl">
                        <CardContent className="p-5 text-sm text-muted-foreground">
                          Nenhuma atualizacao registrada ainda.
                        </CardContent>
                      </Card>
                    ) : (
                      historyDescending.map((entry) => (
                        <Card key={entry.id} className="rounded-3xl">
                          <CardContent className="p-5">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0 flex-1 space-y-1">
                                <p className="text-xl font-semibold text-foreground">
                                  {formatDisplayValue(entry.value, goal.unit)}
                                </p>
                                <p className="text-sm text-muted-foreground">{formatDate(entry.date)}</p>
                                {entry.notes ? (
                                  <p className="pt-2 text-sm leading-6 text-muted-foreground">{entry.notes}</p>
                                ) : null}
                              </div>
                              {onEditHistoryEntry ? (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="shrink-0 text-muted-foreground hover:text-foreground"
                                  aria-label="Editar registro do historico"
                                  onClick={() => onEditHistoryEntry(entry)}
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                              ) : null}
                            </div>
                          </CardContent>
                        </Card>
                      ))
                    )}
                  </section>
                </>
              ) : null}
            </div>
          </div>

          <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 backdrop-blur">
            <div className="mx-auto flex max-w-4xl flex-col gap-3 px-4 py-4">
              <div className="flex gap-2 sm:hidden">
                <Button type="button" variant="outline" onClick={onEdit} disabled={!goal} className="flex-1">
                  <Pencil className="mr-2 h-4 w-4" />
                  Editar
                </Button>
                <Button type="button" variant="destructive" onClick={onDelete} disabled={!goal} className="flex-1">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Excluir
                </Button>
              </div>
              {goal?.status === 'active' && (
                <Button type="button" variant="outline" onClick={() => void onMarkAsCompleted()}>
                  <Check className="mr-2 h-4 w-4" />
                  Concluir meta
                </Button>
              )}
              <Button type="button" onClick={onUpdateProgress} disabled={!goal || goal.status !== 'active'}>
                Atualizar progresso
              </Button>
              {goal?.status === 'active' ? (
                <p className="text-center text-xs text-muted-foreground">
                  Dica: atualize o progresso antes de concluir para registrar o valor final no grafico.
                </p>
              ) : null}
            </div>
          </div>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  )
}
