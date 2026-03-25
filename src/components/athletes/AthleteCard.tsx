import { Avatar } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import toAssetUrl from '@/utils/toAssetUrl'
import { useState } from 'react'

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
  const [pressed, setPressed] = useState(false)

  return (
    <Card
      className={cn(
        'rounded-xl select-none touch-manipulation',
        /* Contraste claro com a lista (bg-gray-50 / dark:bg-gray-900) */
        'border border-gray-400 bg-gray-300 shadow-sm dark:border-gray-700 dark:bg-gray-950',
        'cursor-pointer transition-[background-color,box-shadow,transform] duration-150',
        'hover:bg-gray-400 dark:hover:bg-gray-900',
        /* Laranja só neste card, só enquanto pressiona (estado local — não afeta os outros) */
        pressed &&
          'z-10 scale-[0.98] bg-orange-300 shadow-md ring-2 ring-orange-500/50 dark:bg-orange-950/70 dark:ring-orange-400/40',
        className
      )}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
      onClick={onClick}
    >
      <CardContent className="p-6">
        <div className="flex flex-col items-center gap-3">
          {/* Avatar do atleta */}
          <Avatar
            src={toAssetUrl(photo) || undefined}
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
            <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">{age} anos</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
