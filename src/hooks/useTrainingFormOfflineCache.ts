import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import {
  loadTrainingFormSnapshot,
  saveTrainingFormSnapshot,
} from '@/lib/offline/trainingOfflineDb'
import type { Athlete, AthleteGroup, TrainingModelSummary } from '@/types/api'
import { useEffect, useState } from 'react'

interface UseTrainingFormOfflineCacheParams {
  athletes: Athlete[] | undefined
  trainingModels: TrainingModelSummary[] | undefined
  athleteGroups: AthleteGroup[] | undefined
  /** true enquanto qualquer query do formulário ainda carrega */
  queriesLoading: boolean
}

/**
 * Persiste snapshot dos dados do formulário de novo treino quando online
 * e reutiliza offline após uma visita com sucesso.
 */
export function useTrainingFormOfflineCache({
  athletes,
  trainingModels,
  athleteGroups,
  queriesLoading,
}: UseTrainingFormOfflineCacheParams) {
  const online = useOnlineStatus()
  const [snapshot, setSnapshot] = useState<Awaited<
    ReturnType<typeof loadTrainingFormSnapshot>
  > | null>(null)

  useEffect(() => {
    loadTrainingFormSnapshot().then(setSnapshot)
  }, [])

  useEffect(() => {
    if (!online || queriesLoading) return
    if (
      athletes === undefined ||
      trainingModels === undefined ||
      athleteGroups === undefined
    ) {
      return
    }
    if (athletes.length === 0 || trainingModels.length === 0) return

    const payload = {
      athletes,
      trainingModels,
      athleteGroups,
      updatedAt: Date.now(),
    }
    saveTrainingFormSnapshot(payload)
      .then(() => setSnapshot({ key: 'training-form', ...payload }))
      .catch(() => {})
  }, [online, queriesLoading, athletes, trainingModels, athleteGroups])

  const effectiveAthletes = online
    ? (athletes ?? [])
    : athletes && athletes.length > 0
      ? athletes
      : (snapshot?.athletes ?? [])

  const effectiveModels = online
    ? (trainingModels ?? [])
    : trainingModels && trainingModels.length > 0
      ? trainingModels
      : (snapshot?.trainingModels ?? [])

  const effectiveGroups = online
    ? (athleteGroups ?? [])
    : athleteGroups !== undefined
      ? athleteGroups
      : (snapshot?.athleteGroups ?? [])

  const hasMinimumOfflineData =
    effectiveAthletes.length > 0 && effectiveModels.length > 0

  return {
    online,
    effectiveAthletes,
    effectiveModels,
    effectiveGroups,
    /** Sem dados locais nem remotos suficientes para montar o formulário */
    offlineFormBlocked: !online && !hasMinimumOfflineData,
  }
}
