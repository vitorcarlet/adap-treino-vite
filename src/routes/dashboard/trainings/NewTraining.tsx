import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  MultiSelectAutocomplete,
  type MultiSelectOption,
} from '@/components/ui/multi-select-autocomplete'
import { useAthletes } from '@/hooks/useAthletes'
import { useCreateTraining } from '@/hooks/useTrainings'
import { useTrainingFormOfflineCache } from '@/hooks/useTrainingFormOfflineCache'
import { addPendingTrainingCreate } from '@/lib/offline/trainingOfflineDb'
import { trainingModelsApi } from '@/lib/api/training-models'
import { athleteGroupsApi } from '@/lib/api/athlete-groups'
import type { TrainingModelSummary } from '@/types/api'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Loader2, WifiOff } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

export default function NewTraining() {
  const navigate = useNavigate()
  
  const { data: athletes = [], isLoading: athletesLoading } = useAthletes()
  
  const { data: models = [], isLoading: modelsLoading } = useQuery<TrainingModelSummary[]>({
    queryKey: ['training-models'],
    queryFn: () => trainingModelsApi.getAll(),
  })
  
  const { data: groups = [], isLoading: groupsLoading } = useQuery({
    queryKey: ['athlete-groups'],
    queryFn: () => athleteGroupsApi.getAll(),
  })

  const queriesLoading = athletesLoading || modelsLoading || groupsLoading
  const {
    online,
    effectiveAthletes,
    effectiveModels,
    effectiveGroups,
    offlineFormBlocked,
  } = useTrainingFormOfflineCache({
    athletes,
    trainingModels: models,
    athleteGroups: groups,
    queriesLoading,
  })

  const createTraining = useCreateTraining()
  
  const [selectedAthleteIds, setSelectedAthleteIds] = useState<number[]>([])
  const [selectedGroupIds, setSelectedGroupIds] = useState<number[]>([])
  const [modelId, setModelId] = useState<number | null>(null)

  const finalAthleteIds = useMemo(() => {
    const set = new Set<number>(selectedAthleteIds)
    selectedGroupIds.forEach(gid => {
      const group = effectiveGroups.find(g => g.id === gid)
      if (group?.members) {
        group.members.forEach(m => set.add(m.athlete.id))
      }
    })
    return Array.from(set)
  }, [selectedAthleteIds, selectedGroupIds, effectiveGroups])

  const canSubmit =
    finalAthleteIds.length > 0 &&
    modelId !== null &&
    !createTraining.isPending &&
    !offlineFormBlocked
  
  const selectedModel = useMemo(
    () => effectiveModels.find((model) => model.id === modelId),
    [effectiveModels, modelId]
  )
  const selectedModelFieldsCount = selectedModel
    ? selectedModel._count?.fields ?? selectedModel.fields?.length ?? 0
    : 0

  const athleteOptions = useMemo<MultiSelectOption[]>(
    () =>
      effectiveAthletes.map((athlete) => ({
        value: athlete.id,
        label: athlete.name,
        avatar: athlete.photo ?? null,
      })),
    [effectiveAthletes]
  )

  const groupOptions = useMemo<MultiSelectOption[]>(
    () =>
      effectiveGroups.map((group) => ({
        value: group.id,
        label: group.name,
        description: `${group.members?.length || 0} membro(s)`,
      })),
    [effectiveGroups]
  )

  async function handleCreate() {
    if (finalAthleteIds.length === 0 || !modelId) return

    if (!online) {
      try {
        await addPendingTrainingCreate({
          athleteIds: finalAthleteIds,
          modelId,
          status: 'active',
        })
        toast.success('Treino salvo na fila. Será enviado quando a conexão voltar.')
        navigate('/dashboard/trainings', { replace: true })
      } catch (error) {
        console.error('Erro ao salvar treino offline:', error)
        toast.error('Não foi possível salvar o treino offline.')
      }
      return
    }

    try {
      const created = await createTraining.mutateAsync({
        athleteIds: finalAthleteIds,
        modelId,
        status: 'active',
      })
      navigate(`/dashboard/trainings/${created.id}/active`, { replace: true })
    } catch (error) {
      console.error('Erro ao criar treino:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="border-b border-gray-300 bg-gray-200 px-4 py-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="flex items-center gap-2">
          <Button
            size="icon"
            variant="ghost"
            onClick={() => navigate(-1)}
            className="text-gray-900 dark:text-white"
            aria-label="Voltar"
          >
            <ArrowLeft className="h-5 w-5 shrink-0 text-gray-900 dark:text-white" strokeWidth={2.25} />
          </Button>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Novo treino</h1>
        </div>
      </div>

      <div className="space-y-4 p-4">
        {!online && (
          <div className="flex items-start gap-2 rounded-lg border border-sky-600/40 bg-sky-100 px-3 py-2 text-sm text-sky-950 dark:border-sky-500/30 dark:bg-sky-950/60 dark:text-sky-100">
            <WifiOff className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <p>
              <span className="font-semibold">Modo offline.</span> Os atletas e modelos exibidos vêm do
              último acesso com internet. O treino será enviado ao servidor quando a conexão voltar.
            </p>
          </div>
        )}

        {offlineFormBlocked && (
          <div className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-900 dark:border-red-800 dark:bg-red-950/50 dark:text-red-100">
            Abra esta página com internet ao menos uma vez para carregar atletas e modelos de treino.
            Depois disso, você poderá cadastrar treinos sem conexão.
          </div>
        )}

        <Card className="border border-gray-300 bg-gray-200 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <CardContent className="space-y-6 p-4">
            
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Atletas Individuais
              </label>
              <MultiSelectAutocomplete 
                options={athleteOptions}
                value={selectedAthleteIds} 
                onChange={setSelectedAthleteIds} 
                placeholder="Selecione os atletas..."
                loading={athletesLoading}
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Grupos de Atletas
              </label>
              <MultiSelectAutocomplete 
                options={groupOptions}
                value={selectedGroupIds} 
                onChange={setSelectedGroupIds} 
                placeholder="Selecione os grupos..."
                loading={groupsLoading}
              />
            </div>

            <div className="rounded-lg border border-gray-300 border-l-4 border-l-blue-500 bg-gray-200 p-3 text-sm text-gray-800 shadow-sm dark:border-gray-700 dark:border-l-blue-500 dark:bg-gray-800 dark:text-gray-200">
              <span className="font-semibold">Total: </span> {finalAthleteIds.length} {finalAthleteIds.length === 1 ? 'atleta selecionado' : 'atletas selecionados'} no modelo de treino.
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Modelo de treino
              </label>
              <select
                value={modelId ?? ''}
                onChange={(e) => setModelId(e.target.value ? Number(e.target.value) : null)}
                className="w-full rounded-lg border border-gray-300 bg-gray-100 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900/50"
              >
                <option value="">Selecione um modelo</option>
                {effectiveModels.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.name} - {model.sport.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedModel && (
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Campos do modelo: {selectedModelFieldsCount}
              </p>
            )}
          </CardContent>
        </Card>

        {(queriesLoading && online) && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="animate-spin text-blue-600" size={28} />
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 border-t border-gray-300 bg-gray-200 p-4 pb-safe dark:border-gray-700 dark:bg-gray-800">
        <Button onClick={handleCreate} disabled={!canSubmit} className="w-full h-12 text-base">
          {createTraining.isPending ? (
            <Loader2 className="animate-spin mr-2" />
          ) : !online ? (
            'Salvar na fila'
          ) : (
            'Iniciar treino'
          )}
        </Button>
      </div>
    </div>
  )
}
