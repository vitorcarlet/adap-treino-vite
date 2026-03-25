import { AthleteCard } from '@/components/athletes/AthleteCard'
import { AthleteActionsDrawer } from '@/components/athletes/AthleteActionsDrawer'
import { Button } from '@/components/ui/button'
import { FloatingActionButton } from '@/components/ui/floating-action-button'
import { useAthletes, useDeleteAthlete } from '@/hooks/useAthletes'
import { isOfflineNoCacheError, offlineNoCacheUserMessage } from '@/lib/offline/offlineCacheErrors'
import { Loader2, Filter } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDebounce } from 'use-debounce'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

export default function AthletesPage() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearch] = useDebounce(searchQuery, 300)

  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [genderFilter, setGenderFilter] = useState<'all' | 'male' | 'female' | 'other'>('all')
  const [tempGenderFilter, setTempGenderFilter] = useState<'all' | 'male' | 'female' | 'other'>(
    'all'
  )

  const [selectedAthlete, setSelectedAthlete] = useState<{ id: number; name: string } | null>(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  const deleteAthlete = useDeleteAthlete()

  const {
    data: athletes,
    isLoading,
    error,
  } = useAthletes({
    search: debouncedSearch,
    gender: genderFilter === 'all' ? undefined : genderFilter,
  })

  // Ao abrir o modal as opções temporárias recebem as aplicadas
  const handleOpenFilter = () => {
    setTempGenderFilter(genderFilter)
    setIsFilterOpen(true)
  }

  const handleApplyFilter = () => {
    setGenderFilter(tempGenderFilter)
    setIsFilterOpen(false)
  }

  const handleClearFilter = () => {
    setTempGenderFilter('all')
    setGenderFilter('all')
    setIsFilterOpen(false)
  }

  const handleOpenDrawer = (id: number, name: string) => {
    setSelectedAthlete({ id, name })
    setIsDrawerOpen(true)
  }

  const handleDeleteAthlete = () => {
    if (selectedAthlete) {
      if (window.confirm(`Tem certeza que deseja deletar o atleta ${selectedAthlete.name}?`)) {
        deleteAthlete.mutate(selectedAthlete.id)
      }
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-950 border-b border-gray-200 dark:border-gray-800 px-4 py-4">
        {/* Search */}
        <div className="mt-4 flex flex-col gap-3">
          <input
            type="text"
            placeholder="Buscar atletas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div>
            <Button
              variant="outline"
              className="rounded-full border-orange-500 text-orange-500 hover:bg-orange-500/10 hover:text-orange-600 bg-transparent h-8 font-semibold w-fit text-sm px-4"
              onClick={handleOpenFilter}
            >
              <Filter className="mr-2" size={14} /> Filtros
            </Button>
          </div>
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
          <div className="text-center py-12 px-4">
            <p
              className={
                isOfflineNoCacheError(error)
                  ? 'text-amber-800 dark:text-amber-200'
                  : 'text-red-600 dark:text-red-400'
              }
            >
              {isOfflineNoCacheError(error)
                ? offlineNoCacheUserMessage()
                : `Erro ao carregar atletas: ${error.message}`}
            </p>
          </div>
        )}

        {athletes && athletes.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">Nenhum atleta encontrado</p>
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
                age={athlete.age || 0}
                sports={athlete.sports.map((s) => s.name)}
                onClick={() => handleOpenDrawer(athlete.id, athlete.name)}
              />
            ))}
          </div>
        )}
      </div>
      <FloatingActionButton
        label="Novo Atleta"
        ariaLabel="Novo atleta"
        onClick={() => navigate('/dashboard/athletes/new')}
      />

      <Dialog open={isFilterOpen} onOpenChange={setIsFilterOpen}>
        <DialogContent className="max-w-md w-[calc(100%-2rem)] mx-4 rounded-xl p-0 overflow-hidden dark:bg-gray-800 border-none">
          <DialogTitle className="px-6 py-4 text-lg font-bold border-b border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100">
            Filtros
          </DialogTitle>

          <div className="p-6">
            <h3 className="text-sm font-semibold mb-4 text-gray-700 dark:text-gray-300">Gênero</h3>
            <RadioGroup
              value={tempGenderFilter}
              onValueChange={(v) => setTempGenderFilter(v as 'all' | 'male' | 'female' | 'other')}
              className="flex flex-col gap-3"
            >
              <div className="flex items-center space-x-3">
                <RadioGroupItem
                  value="all"
                  id="gender-all"
                  className="w-5 h-5 text-orange-500 border-gray-400 data-[state=checked]:border-orange-500"
                />
                <label
                  htmlFor="gender-all"
                  className="text-base text-gray-600 dark:text-gray-400 cursor-pointer"
                >
                  Todos
                </label>
              </div>
              <div className="flex items-center space-x-3">
                <RadioGroupItem
                  value="male"
                  id="gender-male"
                  className="w-5 h-5 text-orange-500 border-gray-400 data-[state=checked]:border-orange-500"
                />
                <label
                  htmlFor="gender-male"
                  className="text-base text-gray-600 dark:text-gray-400 cursor-pointer"
                >
                  Masculino
                </label>
              </div>
              <div className="flex items-center space-x-3">
                <RadioGroupItem
                  value="female"
                  id="gender-female"
                  className="w-5 h-5 text-orange-500 border-gray-400 data-[state=checked]:border-orange-500"
                />
                <label
                  htmlFor="gender-female"
                  className="text-base text-gray-600 dark:text-gray-400 cursor-pointer"
                >
                  Feminino
                </label>
              </div>
              <div className="flex items-center space-x-3">
                <RadioGroupItem
                  value="other"
                  id="gender-other"
                  className="w-5 h-5 text-orange-500 border-gray-400 data-[state=checked]:border-orange-500"
                />
                <label
                  htmlFor="gender-other"
                  className="text-base text-gray-600 dark:text-gray-400 cursor-pointer"
                >
                  Outro
                </label>
              </div>
            </RadioGroup>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 p-6 pt-0 border-t border-gray-200 dark:border-gray-700 mt-2">
            <Button
              variant="outline"
              className="flex-1 w-full bg-transparent border-gray-500 text-gray-400 hover:text-gray-300 hover:bg-gray-800 rounded-lg h-12 text-sm font-bold mt-4"
              onClick={handleClearFilter}
            >
              Limpar
            </Button>
            <Button
              className="flex-1 w-full bg-orange-500 hover:bg-orange-600 text-white border-none rounded-lg h-12 text-sm font-bold sm:mt-4"
              onClick={handleApplyFilter}
            >
              Aplicar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AthleteActionsDrawer
        open={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        athleteName={selectedAthlete?.name || ''}
        athleteId={selectedAthlete?.id || 0}
        onView={() => navigate(`/dashboard/athletes/${selectedAthlete?.id}`)}
        onEdit={() => navigate(`/dashboard/athletes/${selectedAthlete?.id}/edit`)}
        onGoals={() => navigate(`/dashboard/athletes/${selectedAthlete?.id}/goals`)}
        onDelete={handleDeleteAthlete}
      />
    </div>
  )
}
