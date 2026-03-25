import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { GoalTimelineEntry } from '@/types/api'
import { formatDate, getGoalStatusLabel } from '@/utils/goalFormatters'
import { CheckCircle2, ChevronRight, CircleDot, XCircle } from 'lucide-react'

interface GoalHistoryTimelineProps {
  history: GoalTimelineEntry[]
  onSelectGoal?: (goalId: number) => void
  emptyTitle?: string
  emptyDescription?: string
}

function getStatusStyles(status: GoalTimelineEntry['status']) {
  switch (status) {
    case 'completed':
      return {
        dot: 'bg-emerald-400',
        card: 'bg-emerald-950/30 border-emerald-900/70',
        icon: CheckCircle2,
      }
    case 'expired':
      return {
        dot: 'bg-red-400',
        card: 'bg-red-950/20 border-red-900/60',
        icon: XCircle,
      }
    default:
      return {
        dot: 'bg-sky-400',
        card: 'bg-sky-950/20 border-sky-900/60',
        icon: CircleDot,
      }
  }
}

export function GoalHistoryTimeline({
  history,
  onSelectGoal,
  emptyTitle = 'Nenhuma meta concluida ainda',
  emptyDescription = 'As metas que voce marcar como alcancadas aparecem aqui, da mais recente para a mais antiga.',
}: GoalHistoryTimelineProps) {
  if (history.length === 0) {
    return (
      <Card className="rounded-2xl border border-dashed border-gray-300 bg-white dark:border-gray-700 dark:bg-gray-900">
        <CardContent className="p-8 text-center">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{emptyTitle}</h3>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{emptyDescription}</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-5 pl-5">
      {history.map((entry, index) => {
        const styles = getStatusStyles(entry.status)
        const Icon = styles.icon
        const content = (
          <Card className={cn('rounded-3xl border', styles.card)}>
            <CardContent className="flex items-start justify-between gap-4 p-5">
              <div className="space-y-2">
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{entry.title}</p>
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Icon className="h-4 w-4" />
                  <span>
                    {getGoalStatusLabel(entry.status)} · {formatDate(entry.date)}
                  </span>
                </div>
              </div>
              {onSelectGoal ? <ChevronRight className="mt-1 h-4 w-4 text-gray-400 dark:text-gray-500" /> : null}
            </CardContent>
          </Card>
        )

        return (
          <div key={entry.id} className="relative">
            {index < history.length - 1 ? (
              <span className="absolute -left-4 top-6 h-[calc(100%+1.5rem)] w-px bg-gray-300 dark:bg-gray-700" aria-hidden="true" />
            ) : null}
            <span
              className={cn(
                'absolute -left-[22px] top-6 h-3.5 w-3.5 rounded-full border-2 border-slate-50 dark:border-slate-950',
                styles.dot
              )}
              aria-hidden="true"
            />
            {onSelectGoal ? (
              <button type="button" className="block w-full text-left" onClick={() => onSelectGoal(entry.id)}>
                {content}
              </button>
            ) : (
              content
            )}
          </div>
        )
      })}
    </div>
  )
}
