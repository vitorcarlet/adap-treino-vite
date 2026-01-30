import { Avatar } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface AthleteCardProps {
  id: number
  name: string
  photo?: string | null
  age?: number
  sports: string[]
  onClick?: () => void
  className?: string
}

export function AthleteCard({ name, photo, age, sports, onClick, className }: AthleteCardProps) {
  return (
    <Card
      className={cn(
        'rounded-xl bg-orange-100/30 border-gray-200 dark:border-gray-800',
        'cursor-pointer hover:bg-orange-100/50 transition-colors',
        'active:scale-98 transition-transform',
        className
      )}
      onClick={onClick}
    >
      <CardContent className="p-6">
        <div className="flex flex-col items-center gap-3">
          {/* Avatar do atleta */}
          <Avatar
            src={photo || undefined}
            alt={name}
            fallback={name.charAt(0).toUpperCase()}
            className="w-20 h-20 border-3 border-white shadow-md"
          />

          {/* Nome do atleta */}
          <h3 className="text-lg font-semibold text-center text-gray-900 dark:text-gray-100">
            {name}
          </h3>

          {/* Esportes */}
          {sports.length > 0 && (
            <div className="flex flex-wrap gap-1 justify-center">
              {sports.map((sport, index) => (
                <span key={index} className="text-xs text-gray-600 dark:text-gray-400">
                  {sport}
                  {index < sports.length - 1 && ', '}
                </span>
              ))}
            </div>
          )}

          {/* Idade */}
          {age !== undefined && (
            <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
              {age} anos
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
