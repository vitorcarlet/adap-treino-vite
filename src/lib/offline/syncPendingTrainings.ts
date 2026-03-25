import { trainingsApi } from '@/lib/api/trainings'
import {
  getPendingTrainingCreates,
  getPendingTrainingUpdates,
  removePendingTrainingCreate,
  removePendingTrainingUpdate,
} from '@/lib/offline/trainingOfflineDb'

export interface SyncPendingResult {
  /** Novos treinos enviados (POST) */
  syncedCreates: number
  /** Treinos em andamento / finalização enviados (PUT) */
  syncedUpdates: number
  failed: number
}

/**
 * Envia fila offline: criações e depois atualizações (PUT).
 */
export async function syncPendingTrainings(): Promise<SyncPendingResult> {
  let syncedCreates = 0
  let syncedUpdates = 0
  let failed = 0

  const pendingCreates = await getPendingTrainingCreates()
  for (const row of pendingCreates) {
    try {
      await trainingsApi.create(row.payload)
      await removePendingTrainingCreate(row.localId)
      syncedCreates++
    } catch {
      failed++
    }
  }

  const pendingUpdates = await getPendingTrainingUpdates()
  for (const row of pendingUpdates) {
    try {
      await trainingsApi.update(row.trainingId, row.payload)
      await removePendingTrainingUpdate(row.trainingId)
      syncedUpdates++
    } catch {
      failed++
    }
  }

  return { syncedCreates, syncedUpdates, failed }
}
