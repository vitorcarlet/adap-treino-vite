import { athletesApi } from '@/lib/api/athletes'
import { goalsApi, personalRecordsApi } from '@/lib/api/goals'
import {
  getPendingAthleteOps,
  removePendingAthleteOp,
} from '@/lib/offline/trainingOfflineDb'
import type { AthletePendingPayload } from '@/lib/offline/athletesOfflineTypes'

function resolveGoalId(goalId: number, tempMap: Map<number, number>): number {
  if (goalId >= 0) return goalId
  return tempMap.get(goalId) ?? goalId
}

/**
 * Envia fila de operações de atletas / metas / recordes (modo offline).
 */
export async function syncAthletesPending(): Promise<{ synced: number; failed: number }> {
  const rows = await getPendingAthleteOps()
  const tempGoalIdMap = new Map<number, number>()
  let synced = 0
  let failed = 0

  for (const row of rows) {
    const p = row.payload as AthletePendingPayload
    try {
      switch (p.kind) {
        case 'athlete_update':
          await athletesApi.update(p.athleteId, p.data)
          break
        case 'goal_create': {
          const created = await goalsApi.create(p.athleteId, p.data)
          tempGoalIdMap.set(p.tempGoalId, created.id)
          break
        }
        case 'goal_update': {
          const gid = resolveGoalId(p.goalId, tempGoalIdMap)
          if (gid < 0) throw new Error('Meta pendente ainda não sincronizada')
          await goalsApi.update(p.athleteId, gid, p.data)
          break
        }
        case 'goal_delete': {
          const gid = resolveGoalId(p.goalId, tempGoalIdMap)
          if (gid < 0) throw new Error('Meta pendente ainda não sincronizada')
          await goalsApi.delete(p.athleteId, gid)
          break
        }
        case 'goal_progress_add': {
          const gid = resolveGoalId(p.goalId, tempGoalIdMap)
          if (gid < 0) throw new Error('Meta pendente ainda não sincronizada')
          await goalsApi.addProgress(gid, p.data)
          break
        }
        case 'goal_progress_patch':
          await goalsApi.updateProgressHistoryForAthlete(
            p.athleteId,
            resolveGoalId(p.goalId, tempGoalIdMap),
            p.historyId,
            p.data
          )
          break
        case 'goal_status': {
          const gid = resolveGoalId(p.goalId, tempGoalIdMap)
          if (gid < 0) throw new Error('Meta pendente ainda não sincronizada')
          await goalsApi.updateStatus(gid, p.data)
          break
        }
        case 'pr_update':
          await personalRecordsApi.update(p.athleteId, p.recordId, p.data)
          break
        case 'pr_delete':
          await personalRecordsApi.delete(p.athleteId, p.recordId)
          break
      }
      await removePendingAthleteOp(row.opId)
      synced++
    } catch {
      failed++
    }
  }

  return { synced, failed }
}
