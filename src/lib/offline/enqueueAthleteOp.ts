import type { AthletePendingPayload } from '@/lib/offline/athletesOfflineTypes'
import { registerOutboxSync } from '@/lib/offline/registerOutboxSync'
import { addPendingAthleteOp } from '@/lib/offline/trainingOfflineDb'

export async function enqueueAthletePendingOp(payload: AthletePendingPayload): Promise<string> {
  const opId = await addPendingAthleteOp(payload)
  void registerOutboxSync()
  return opId
}
