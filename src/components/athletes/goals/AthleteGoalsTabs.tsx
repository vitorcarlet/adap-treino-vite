import { cn } from '@/lib/utils'
import { Flag, History, Trophy } from 'lucide-react'

export type AthleteGoalsTab = 'active' | 'records' | 'history'

interface AthleteGoalsTabsProps {
  value: AthleteGoalsTab
  onChange: (value: AthleteGoalsTab) => void
}

const items: Array<{
  value: AthleteGoalsTab
  label: string
  icon: typeof Flag
}> = [
  { value: 'active', label: 'Metas Ativas', icon: Flag },
  { value: 'records', label: 'Recordes', icon: Trophy },
  { value: 'history', label: 'Historico', icon: History },
]

/** Mesmo padrão visual de `BottomNav` (treinos / atletas / config) */
export function AthleteGoalsTabs({ value, onChange }: AthleteGoalsTabsProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-gray-200 bg-gray-200 pb-safe dark:border-gray-800 dark:bg-gray-950">
      <div className="mx-auto grid h-16 max-w-3xl grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon
          const isActive = value === item.value

          return (
            <button
              key={item.value}
              type="button"
              onClick={() => onChange(item.value)}
              className={cn(
                'flex flex-col items-center justify-center gap-1 transition-colors',
                isActive
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100'
              )}
            >
              <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              <span
                className={cn(
                  'text-xs',
                  isActive && 'font-semibold'
                )}
              >
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
