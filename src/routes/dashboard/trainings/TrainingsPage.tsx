import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { useTrainings } from '@/hooks/useTrainings'
import { sportsApi, trainingModelsApi } from '@/lib/api'
import {
  getPendingTrainingCreates,
  getPendingTrainingUpdates,
} from '@/lib/offline/trainingOfflineDb'
import type { Sport, TrainingModelSummary, TrainingStatus } from '@/types/api'
import toAssetUrl from '@/utils/toAssetUrl'
import { useQuery } from '@tanstack/react-query'
import { format, isToday, isYesterday } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Clock, Download, Filter, Loader2, Plus, Search, WifiOff } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function TrainingsPage() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [filterDialogOpen, setFilterDialogOpen] = useState(false)
  const [filterSportId, setFilterSportId] = useState<number | null>(null)
  const [filterStatus, setFilterStatus] = useState<'all' | TrainingStatus>('all')
  const [filterStartDate, setFilterStartDate] = useState('')
  const [filterEndDate, setFilterEndDate] = useState('')

  const online = useOnlineStatus()
  const { data: trainings, isLoading, error } = useTrainings()
  const { data: trainingModels = [] } = useQuery<TrainingModelSummary[]>({
    queryKey: ['training-models'],
    queryFn: () => trainingModelsApi.getAll(),
  })
  const [pendingOffline, setPendingOffline] = useState<
    Awaited<ReturnType<typeof getPendingTrainingCreates>>
  >([])
  const [pendingUpdates, setPendingUpdates] = useState<
    Awaited<ReturnType<typeof getPendingTrainingUpdates>>
  >([])

  useEffect(() => {
    void getPendingTrainingCreates().then(setPendingOffline)
    void getPendingTrainingUpdates().then(setPendingUpdates)
  }, [trainings, online])

  const pendingOfflineWithLabels = useMemo(() => {
    return pendingOffline.map((row) => {
      const model = trainingModels.find((m) => m.id === row.payload.modelId)
      const modelLabel = model
        ? `${model.name} (${model.sport.name})`
        : `Modelo #${row.payload.modelId}`
      return { ...row, modelLabel }
    })
  }, [pendingOffline, trainingModels])
  const { data: sports = [] } = useQuery<Sport[]>({
    queryKey: ['sports'],
    queryFn: async () => {
      const response = await sportsApi.getAll()
      return response.data
    },
  })

  const modelById = useMemo(
    () => new Map(trainingModels.map((model) => [model.id, model])),
    [trainingModels]
  )

  const filteredTrainings = useMemo(() => {
    if (!trainings) return []

    const query = searchQuery.trim().toLowerCase()

    return trainings.filter((training) => {
      const model = modelById.get(training.modelName)
      const participants = training.participants || []
      const participantNames = participants.map((p) => p.name.toLowerCase()).join(' ')

      const matchesSearch =
        !query ||
        String(training.id).includes(query) ||
        participantNames.includes(query) ||
        (model?.name ?? '').toLowerCase().includes(query)

      const matchesSport = !filterSportId || model?.sportId === filterSportId
      const matchesStatus = filterStatus === 'all' || training.status === filterStatus

      const trainingDate = new Date(training.date)
      const matchesStartDate = !filterStartDate || trainingDate >= new Date(filterStartDate)
      const matchesEndDate = !filterEndDate || trainingDate <= new Date(filterEndDate)

      return matchesSearch && matchesSport && matchesStatus && matchesStartDate && matchesEndDate
    })
  }, [
    trainings,
    searchQuery,
    filterSportId,
    filterStatus,
    filterStartDate,
    filterEndDate,
    modelById,
  ])

  console.log('filteredTrainings', filteredTrainings)

  const groupedTrainings = useMemo(() => {
    return filteredTrainings.reduce<Record<string, typeof filteredTrainings>>((acc, training) => {
      const trainingDate = new Date(training.date)
      let dateLabel: string

      if (isToday(trainingDate)) {
        dateLabel = 'Hoje'
      } else if (isYesterday(trainingDate)) {
        dateLabel = 'Ontem'
      } else {
        dateLabel = format(trainingDate, 'dd/MM/yyyy', { locale: ptBR })
      }

      if (!acc[dateLabel]) {
        acc[dateLabel] = []
      }
      acc[dateLabel].push(training)
      return acc
    }, {})
  }, [filteredTrainings])

  const activeFiltersCount = [
    filterSportId !== null,
    filterStatus !== 'all',
    filterStartDate !== '',
    filterEndDate !== '',
  ].filter(Boolean).length

  function clearFilters() {
    setFilterSportId(null)
    setFilterStatus('all')
    setFilterStartDate('')
    setFilterEndDate('')
  }

  function handleTrainingClick(id: number, status: TrainingStatus) {
    if (status === 'active') {
      navigate(`/dashboard/trainings/${id}/active`)
      return
    }
    navigate(`/dashboard/trainings/${id}`)
  }

  function exportCsv() {
    if (!filteredTrainings.length) return

    const headers = ['ID', 'Data', 'Status', 'Atleta', 'Modelo', 'Exercicios']
    const rows = filteredTrainings.map((training) => {
      const participantNames = training.participants?.map((p) => p.name).join(', ') ?? 'Nenhum'
      const model = modelById.get(training.modelName)
      return [
        training.id,
        format(new Date(training.date), 'dd/MM/yyyy HH:mm'),
        training.status,
        participantNames,
        model?.name ?? `Modelo #${training.modelName}`,
        // getExercisesCount(training),
      ]
    })

    const csv = [headers, ...rows]
      .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(','))
      .join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `treinos-${format(new Date(), 'yyyy-MM-dd-HH-mm')}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  function statusLabel(status: TrainingStatus) {
    if (status === 'active') return 'Em andamento'
    if (status === 'completed') return 'Finalizado'
    return 'Rascunho'
  }

  function statusChipClass(status: TrainingStatus) {
    if (status === 'active')
      return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
    if (status === 'completed')
      return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
    return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="border-b border-gray-200 bg-white px-4 py-4 dark:border-gray-800 dark:bg-gray-950">
        {!online && (
          <div className="mb-3 flex items-center gap-2 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-950 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-100">
            <WifiOff className="h-4 w-4 shrink-0" aria-hidden />
            <span>Modo offline: lista e treinos podem estar desatualizados até reconectar.</span>
          </div>
        )}
        <div className="mt-4 flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              size={16}
              strokeWidth={2.25}
              className=" h-5 w-5 shrink-0 pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-900 dark:text-white"
            />
            <input
              type="text"
              placeholder="Buscar por atleta, modelo ou ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>
          <Button
            size="icon"
            variant="outline"
            className="text-gray-900 dark:text-white"
            onClick={exportCsv}
            disabled={!filteredTrainings.length}
          >
            <Download
              className="h-5 w-5 shrink-0 text-gray-900 dark:text-white"
              strokeWidth={2.25}
              size={18}
            />
          </Button>
          <Button
            size="icon"
            variant="outline"
            className="text-gray-900 dark:text-white"
            onClick={() => setFilterDialogOpen(true)}
          >
            <Filter
              className="h-5 w-5 shrink-0 text-gray-900 dark:text-white"
              strokeWidth={2.25}
              size={18}
            />
          </Button>
        </div>

        {activeFiltersCount > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {filterSportId && (
              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                Esporte: {sports.find((sport) => sport.id === filterSportId)?.name ?? filterSportId}
              </span>
            )}
            {filterStatus !== 'all' && (
              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                Status: {statusLabel(filterStatus)}
              </span>
            )}
            {filterStartDate && (
              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                Desde: {format(new Date(filterStartDate), 'dd/MM/yyyy')}
              </span>
            )}
            {filterEndDate && (
              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                Ate: {format(new Date(filterEndDate), 'dd/MM/yyyy')}
              </span>
            )}
            <button
              onClick={clearFilters}
              className="rounded-full border border-gray-300 px-3 py-1 text-xs text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              Limpar tudo
            </button>
          </div>
        )}
      </div>

      <div className="p-4">
        {(pendingOfflineWithLabels.length > 0 || pendingUpdates.length > 0) && (
          <div className="mb-3 space-y-3">
            <h2 className="text-sm font-semibold text-amber-900 dark:text-amber-200">
              Aguardando envio ao servidor
            </h2>
            {pendingOfflineWithLabels.map((row) => (
              <Card
                key={row.localId}
                className="border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/40"
              >
                <CardContent className="p-3 text-sm text-amber-950 dark:text-amber-100">
                  <p className="font-medium">
                    Novo treino · {row.payload.athleteIds.length}{' '}
                    {row.payload.athleteIds.length === 1 ? 'atleta' : 'atletas'} · {row.modelLabel}
                  </p>
                  <p className="text-xs text-amber-700 dark:text-amber-300/90">
                    {format(new Date(row.createdAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                  </p>
                </CardContent>
              </Card>
            ))}
            {pendingUpdates.map((row) => (
              <Card
                key={row.trainingId}
                className="border-violet-300 bg-violet-50 dark:border-violet-700 dark:bg-violet-950/40"
              >
                <CardContent className="p-3 text-sm text-violet-950 dark:text-violet-100">
                  <p className="font-medium">
                    Treino #{row.trainingId} ·{' '}
                    {row.intent === 'complete' ? 'Finalização' : 'Progresso salvo'}
                  </p>
                  <p className="text-xs text-violet-700 dark:text-violet-300/90">
                    {format(new Date(row.updatedAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {isLoading && (
          <div className="flex justify-center py-12">
            <Loader2 className="animate-spin text-blue-600" size={32} />
          </div>
        )}

        {error && (
          <p className="py-12 text-center text-red-600 dark:text-red-400">
            Erro ao carregar treinos: {error.message}
          </p>
        )}

        {!isLoading && !error && Object.keys(groupedTrainings).length === 0 && (
          <p className="py-12 text-center text-gray-600 dark:text-gray-400">
            Nenhum treino encontrado.
          </p>
        )}

        <div className="space-y-4">
          {Object.entries(groupedTrainings).map(([date, trainingsByDate]) => (
            <section key={date} className="space-y-2">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                {date}
              </h2>

              <div className="space-y-2">
                {trainingsByDate.map((training) => {
                  const model = modelById.get(training.modelName)
                  const participants = training.participants || []
                  const displayedParticipants = participants.slice(0, 3)
                  const remainingCount = participants.length - 3
                  const participantNames = participants.map((p) => p.name).join(', ')

                  return (
                    <Card
                      key={training.id}
                      className="cursor-pointer border border-gray-300 bg-gray-200 shadow-sm transition-colors hover:bg-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
                      onClick={() => handleTrainingClick(training.id, training.status)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          {/* Avatar Stack */}
                          <div className="flex -space-x-3 shrink-0">
                            {displayedParticipants.map((participant, i) => (
                              <Avatar
                                key={participant.id}
                                src={toAssetUrl(participant.photo) || undefined}
                                alt={participant.name}
                                fallback={participant.name.charAt(0).toUpperCase()}
                                className="h-10 w-10 ring-2 ring-white dark:ring-gray-800"
                                style={{ zIndex: 10 - i }}
                              />
                            ))}
                            {remainingCount > 0 && (
                              <div
                                className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-300 text-[10px] font-bold text-gray-700 ring-2 ring-white dark:bg-gray-700 dark:text-gray-300 dark:ring-gray-800"
                                style={{ zIndex: 0 }}
                              >
                                +{remainingCount}
                              </div>
                            )}
                            {participants.length === 0 && (
                              <Avatar
                                fallback="?"
                                className="h-10 w-10 ring-2 ring-white dark:ring-gray-800"
                              />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <h3 className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                                  Treino {training.name || ''} {model?.name ?? ''} #{training.id}
                                </h3>
                                <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                                  {participantNames || 'Sem participantes'}
                                </p>
                              </div>
                              <span
                                className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${statusChipClass(training.status)}`}
                              >
                                {statusLabel(training.status)}
                              </span>
                            </div>

                            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-gray-500 dark:text-gray-400">
                              <div className="flex items-center gap-1">
                                <span>
                                  {format(new Date(training.date), "HH:mm 'h'", { locale: ptBR })}
                                </span>
                              </div>
                              {training.duration > 0 && (
                                <div className="flex items-center gap-1">
                                  <Clock size={12} strokeWidth={2.5} />
                                  <span>
                                    {Math.floor(training.duration / 3600)}h{' '}
                                    {Math.floor((training.duration % 3600) / 60)}min
                                  </span>
                                </div>
                              )}
                              <span className="rounded bg-gray-300/80 px-1.5 py-0.5 dark:bg-gray-700/80">
                                {model?.name ?? `Modelo #${training.modelName}`}
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      </div>

      <Dialog open={filterDialogOpen} onOpenChange={setFilterDialogOpen}>
        <DialogContent>
          <DialogTitle>Filtros Avancados</DialogTitle>
          <div className="space-y-4 px-6 pb-6 pt-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Esporte
              </label>
              <select
                value={filterSportId ?? ''}
                onChange={(e) => setFilterSportId(e.target.value ? Number(e.target.value) : null)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
              >
                <option value="">Todos os esportes</option>
                {sports.map((sport) => (
                  <option key={sport.id} value={sport.id}>
                    {sport.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as 'all' | TrainingStatus)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
              >
                <option value="all">Todos</option>
                <option value="draft">Rascunho</option>
                <option value="active">Em andamento</option>
                <option value="completed">Finalizados</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Data inicial
              </label>
              <input
                type="date"
                value={filterStartDate}
                onChange={(e) => setFilterStartDate(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Data final
              </label>
              <input
                type="date"
                value={filterEndDate}
                onChange={(e) => setFilterEndDate(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button variant="outline" onClick={clearFilters}>
                Limpar
              </Button>
              <Button onClick={() => setFilterDialogOpen(false)}>Aplicar</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <button
        type="button"
        onClick={() => navigate('/dashboard/trainings/new')}
        className="group fixed bottom-20 right-4 z-40 flex h-16 w-16 items-center justify-center
         rounded-full bg-blue-600
          text-white shadow-lg transition-all duration-300 hover:scale-110 hover:bg-blue-700"
        aria-label="Novo treino"
        style={{
          borderRadius: '50%',
          border: '2px solid #646cff',
        }}
      >
        <span
          className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded bg-gray-900
         px-2 py-1 text-xs font-medium text-white opacity-0 shadow-sm transition-all
          duration-300 translate-x-4 group-hover:translate-x-0 group-hover:opacity-100 dark:bg-gray-800"
        >
          Novo treino
        </span>
        <Plus
          size={32}
          strokeWidth={2.5}
          className="transition-transform duration-300 group-hover:rotate-90"
        />
      </button>
    </div>
  )
}
