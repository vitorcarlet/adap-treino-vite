import type { TrainingSummary } from '@/types/training'
import { db } from './dexieClient'

const TRAININGS_KEY = 'trainings'

function serializeTrainings(trainings: TrainingSummary[]) {
  return trainings.map((t) => ({ ...t, date: new Date(t.date).toISOString() }))
}

function deserializeTrainings(raw: any): TrainingSummary[] {
  if (!Array.isArray(raw)) return []
  return raw.map((t) => ({ ...t, date: new Date(t.date) })) as TrainingSummary[]
}

export async function saveTrainingsToCache(trainings: TrainingSummary[]) {
  try {
    await db.offlineTrainings.put({
      key: TRAININGS_KEY,
      trainings: serializeTrainings(trainings),
      updatedAt: Date.now(),
    })
  } catch (err) {
    console.warn('Could not persist trainings cache', err)
  }
}

export async function loadTrainingsFromCache(): Promise<TrainingSummary[] | null> {
  try {
    const entry = await db.offlineTrainings.get(TRAININGS_KEY)
    if (!entry?.trainings) return null
    return deserializeTrainings(entry.trainings)
  } catch (err) {
    console.warn('Could not load trainings cache', err)
    return null
  }
}
