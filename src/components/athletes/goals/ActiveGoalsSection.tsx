import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import type { Goal } from '@/types/api'
import { formatDate, formatDisplayValue } from '@/utils/goalFormatters'
import { ArrowRight } from 'lucide-react'

interface ActiveGoalsSectionProps {
  goals: Goal[]
  onSelectGoal: (goalId: number) => void
  onCreateGoal: () => void
}

export function ActiveGoalsSection({
  goals,
  onSelectGoal,
  onCreateGoal,
}: ActiveGoalsSectionProps) {
  if (goals.length === 0) {
    return (
      <Card className="rounded-2xl border border-dashed border-gray-300 bg-white dark:border-gray-700 dark:bg-gray-900">
        <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
          <div className="space-y-2">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Sem metas registradas</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Cadastre a primeira meta para acompanhar o progresso do atleta.
            </p>
          </div>
          <Button type="button" onClick={onCreateGoal}>
            Criar Meta
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {goals.map((goal) => {
        const currentValue = goal.currentValue ?? goal.startValue ?? 0

        return (
          <button key={goal.id} type="button" className="block w-full text-left" onClick={() => onSelectGoal(goal.id)}>
            <Card className="overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:border-blue-300 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-blue-600/50">
              <CardContent className="space-y-4 p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">{goal.title}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Alvo ate {formatDate(goal.targetDate)}
                    </p>
                  </div>
                  <ArrowRight className="mt-1 h-4 w-4 text-gray-400 dark:text-gray-500" />
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Meta</p>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {formatDisplayValue(goal.targetValue, goal.unit)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Atual</p>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {formatDisplayValue(currentValue, goal.unit)}
                    </p>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Progresso</p>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {Math.round(goal.progressPercentage)}%
                    </p>
                  </div>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-[width]"
                    style={{ width: `${Math.max(0, Math.min(100, goal.progressPercentage))}%` }}
                  />
                </div>
              </CardContent>
            </Card>
          </button>
        )
      })}
    </div>
  )
}
