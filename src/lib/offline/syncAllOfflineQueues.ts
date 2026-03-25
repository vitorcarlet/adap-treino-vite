import { syncAthletesPending } from '@/lib/offline/syncAthletesPending'
import { syncPendingTrainings } from '@/lib/offline/syncPendingTrainings'

export async function syncAllOfflineQueues() {
  const trainings = await syncPendingTrainings()
  const athletes = await syncAthletesPending()
  return {
    ...trainings,
    athletesSynced: athletes.synced,
    athletesFailed: athletes.failed,
  }
}
