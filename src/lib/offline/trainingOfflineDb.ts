import Dexie, { type Table } from 'dexie'
import type {
  Athlete,
  AthleteGroup,
  CreateTrainingRequest,
  TrainingModelSummary,
  UpdateTrainingRequest,
} from '@/types/api'
import type { AthletePendingPayload } from '@/lib/offline/athletesOfflineTypes'

const SNAPSHOT_KEY = 'training-form' as const

export interface PendingTrainingCreate {
  localId: string
  payload: CreateTrainingRequest
  createdAt: string
}

/** PUT /api/trainings/:id pendente (salvar progresso ou finalizar) */
export interface PendingTrainingUpdate {
  trainingId: number
  payload: UpdateTrainingRequest
  intent: 'save' | 'complete'
  updatedAt: string
}

export interface TrainingFormSnapshot {
  key: typeof SNAPSHOT_KEY
  athletes: Athlete[]
  trainingModels: TrainingModelSummary[]
  athleteGroups: AthleteGroup[]
  updatedAt: number
}

export interface AthletesListCacheRow {
  cacheKey: string
  athletes: Athlete[]
  updatedAt: number
}

export interface AthleteDetailCacheRow {
  athleteId: number
  athlete: Athlete
  updatedAt: number
}

export interface GoalsDashboardCacheRow {
  athleteId: number
  data: import('@/types/api').GoalsDashboardResponse
  updatedAt: number
}

export interface GoalsCompletedCacheRow {
  athleteId: number
  goals: import('@/types/api').Goal[]
  updatedAt: number
}

export interface GoalDetailCacheRow {
  detailKey: string
  data: import('@/types/api').GoalDetail
  updatedAt: number
}

export interface PendingAthleteOpRow {
  opId: string
  createdAt: string
  payload: AthletePendingPayload
}

class TrainingOfflineDB extends Dexie {
  pendingCreates!: Table<PendingTrainingCreate, string>
  snapshots!: Table<TrainingFormSnapshot, string>
  pendingUpdates!: Table<PendingTrainingUpdate, number>
  athletesListCache!: Table<AthletesListCacheRow, string>
  athleteDetailCache!: Table<AthleteDetailCacheRow, number>
  goalsDashboardCache!: Table<GoalsDashboardCacheRow, number>
  goalsCompletedCache!: Table<GoalsCompletedCacheRow, number>
  goalDetailCache!: Table<GoalDetailCacheRow, string>
  pendingAthleteOps!: Table<PendingAthleteOpRow, string>

  constructor() {
    super('adap-treino-offline')
    this.version(1).stores({
      pendingCreates: 'localId, createdAt',
      snapshots: 'key',
    })
    this.version(2).stores({
      pendingCreates: 'localId, createdAt',
      snapshots: 'key',
      pendingUpdates: 'trainingId, updatedAt',
    })
    this.version(3).stores({
      pendingCreates: 'localId, createdAt',
      snapshots: 'key',
      pendingUpdates: 'trainingId, updatedAt',
      athletesListCache: 'cacheKey, updatedAt',
      athleteDetailCache: 'athleteId, updatedAt',
      goalsDashboardCache: 'athleteId, updatedAt',
      goalsCompletedCache: 'athleteId, updatedAt',
      goalDetailCache: 'detailKey, updatedAt',
      pendingAthleteOps: 'opId, createdAt',
    })
  }
}

export const trainingOfflineDb = new TrainingOfflineDB()

export async function saveTrainingFormSnapshot(data: Omit<TrainingFormSnapshot, 'key'>) {
  await trainingOfflineDb.snapshots.put({
    key: SNAPSHOT_KEY,
    ...data,
  })
}

export async function loadTrainingFormSnapshot(): Promise<TrainingFormSnapshot | undefined> {
  return trainingOfflineDb.snapshots.get(SNAPSHOT_KEY)
}

export async function addPendingTrainingCreate(
  payload: CreateTrainingRequest
): Promise<string> {
  const localId = crypto.randomUUID()
  const createdAt = new Date().toISOString()
  await trainingOfflineDb.pendingCreates.put({
    localId,
    payload,
    createdAt,
  })
  return localId
}

export async function getPendingTrainingCreates(): Promise<PendingTrainingCreate[]> {
  return trainingOfflineDb.pendingCreates.orderBy('createdAt').reverse().toArray()
}

export async function removePendingTrainingCreate(localId: string) {
  await trainingOfflineDb.pendingCreates.delete(localId)
}

export async function upsertPendingTrainingUpdate(
  trainingId: number,
  payload: UpdateTrainingRequest,
  intent: PendingTrainingUpdate['intent']
) {
  await trainingOfflineDb.pendingUpdates.put({
    trainingId,
    payload,
    intent,
    updatedAt: new Date().toISOString(),
  })
}

export async function getPendingTrainingUpdates(): Promise<PendingTrainingUpdate[]> {
  return trainingOfflineDb.pendingUpdates.orderBy('updatedAt').reverse().toArray()
}

export async function removePendingTrainingUpdate(trainingId: number) {
  await trainingOfflineDb.pendingUpdates.delete(trainingId)
}

export async function getPendingTrainingUpdate(
  trainingId: number
): Promise<PendingTrainingUpdate | undefined> {
  return trainingOfflineDb.pendingUpdates.get(trainingId)
}

export async function addPendingAthleteOp(payload: AthletePendingPayload): Promise<string> {
  const opId = crypto.randomUUID()
  await trainingOfflineDb.pendingAthleteOps.put({
    opId,
    createdAt: new Date().toISOString(),
    payload,
  })
  return opId
}

export async function getPendingAthleteOps(): Promise<PendingAthleteOpRow[]> {
  return trainingOfflineDb.pendingAthleteOps.orderBy('createdAt').toArray()
}

export async function removePendingAthleteOp(opId: string) {
  await trainingOfflineDb.pendingAthleteOps.delete(opId)
}
