import { AthleteCard } from '@/components/athletes/AthleteCard'
import { Button } from '@/components/ui/button'
import { useAthletes } from '@/hooks/useAthletes'
import { Loader2, Plus } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDebounce } from 'use-debounce'

export default function AthletesPage() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearch] = useDebounce(searchQuery, 300)

  const { data: athletes, isLoading, error } = useAthletes({
    search: debouncedSearch,
  })

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-950 border-b border-gray-200 dark:border-gray-800 px-4 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Atletas</h1>
          <Button size="icon" onClick={() => navigate('/dashboard/athletes/new')}>
            <Plus size={20} />
          </Button>
        </div>

        {/* Search */}
        <div className="mt-4">
          <input
            type="text"
            placeholder="Buscar atletas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Athletes Grid */}
      <div className="p-4">
        {isLoading && (
          <div className="flex justify-center py-12">
            <Loader2 className="animate-spin text-blue-600" size={32} />
          </div>
        )}

        {error && (
          <div className="text-center py-12">
            <p className="text-red-600 dark:text-red-400">
              Erro ao carregar atletas: {error.message}
            </p>
          </div>
        )}

        {athletes && athletes.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">
              Nenhum atleta encontrado
            </p>
          </div>
        )}

        {athletes && athletes.length > 0 && (
          <div className="grid grid-cols-2 gap-4">
            {athletes.map((athlete) => (
              <AthleteCard
                key={athlete.id}
                id={athlete.id}
                name={athlete.name}
                photo={athlete.photo}
                age={athlete.age}
                sports={athlete.sports.map((s) => s.name)}
                onClick={() => navigate(`/dashboard/athletes/${athlete.id}`)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
