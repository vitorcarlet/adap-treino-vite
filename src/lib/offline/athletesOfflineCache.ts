import { trainingOfflineDb } from '@/lib/offline/trainingOfflineDb'
import type { GetAthletesParams } from '@/lib/api/athletes'
import type {
  AddGoalProgressRequest,
  Athlete,
  CreateGoalRequest,
  Goal,
  GoalDetail,
  GoalsDashboardResponse,
  PersonalRecordSummary,
  UpdateAthleteRequest,
} from '@/types/api'

export function athletesListCacheKey(filters?: GetAthletesParams): string {
  return JSON.stringify(filters ?? {})
}

export async function saveAthletesListCache(
  filters: GetAthletesParams | undefined,
  athletes: Athlete[]
) {
  const cacheKey = athletesListCacheKey(filters)
  await trainingOfflineDb.athletesListCache.put({
    cacheKey,
    athletes,
    updatedAt: Date.now(),
  })
}

export async function loadAthletesListCache(
  filters?: GetAthletesParams
): Promise<Athlete[] | undefined> {
  const row = await trainingOfflineDb.athletesListCache.get(athletesListCacheKey(filters))
  return row?.athletes
}

export async function saveAthleteDetailCache(athlete: Athlete) {
  await trainingOfflineDb.athleteDetailCache.put({
    athleteId: athlete.id,
    athlete,
    updatedAt: Date.now(),
  })
}

export async function loadAthleteDetailCache(athleteId: number): Promise<Athlete | undefined> {
  const row = await trainingOfflineDb.athleteDetailCache.get(athleteId)
  return row?.athlete
}

export function mergeAthletePatch(base: Athlete, patch: UpdateAthleteRequest): Athlete {
  const next: Athlete = {
    ...base,
    ...patch,
    name: patch.name ?? base.name,
    birthDate: patch.birthDate !== undefined ? patch.birthDate : base.birthDate,
    gender: patch.gender !== undefined ? patch.gender : base.gender,
    height: patch.height !== undefined ? patch.height : base.height,
    weight: patch.weight !== undefined ? patch.weight : base.weight,
    notes: patch.notes !== undefined ? patch.notes : base.notes,
    photo: patch.photo !== undefined ? patch.photo : base.photo,
  }
  if (patch.sportIds && patch.sportIds.length > 0) {
    const nameById = new Map(base.sports?.map((s) => [s.id, s.name]) ?? [])
    next.sports = patch.sportIds.map((id) => ({
      id,
      name: nameById.get(id) ?? '',
      isMain: base.sports?.find((s) => s.id === id)?.isMain ?? false,
    }))
  }
  return next
}

export async function saveGoalsDashboardCache(athleteId: number, data: GoalsDashboardResponse) {
  await trainingOfflineDb.goalsDashboardCache.put({
    athleteId,
    data,
    updatedAt: Date.now(),
  })
}

export async function loadGoalsDashboardCache(
  athleteId: number
): Promise<GoalsDashboardResponse | undefined> {
  const row = await trainingOfflineDb.goalsDashboardCache.get(athleteId)
  return row?.data
}

export async function saveGoalsCompletedCache(athleteId: number, goals: Goal[]) {
  await trainingOfflineDb.goalsCompletedCache.put({
    athleteId,
    goals,
    updatedAt: Date.now(),
  })
}

export async function loadGoalsCompletedCache(athleteId: number): Promise<Goal[] | undefined> {
  const row = await trainingOfflineDb.goalsCompletedCache.get(athleteId)
  return row?.goals
}

export async function saveGoalDetailCache(athleteId: number, goalId: number, data: GoalDetail) {
  await trainingOfflineDb.goalDetailCache.put({
    detailKey: `${athleteId}-${goalId}`,
    data,
    updatedAt: Date.now(),
  })
}

export async function loadGoalDetailCache(
  athleteId: number,
  goalId: number
): Promise<GoalDetail | undefined> {
  const row = await trainingOfflineDb.goalDetailCache.get(`${athleteId}-${goalId}`)
  return row?.data
}

export function buildOptimisticGoal(
  tempId: number,
  athleteId: number,
  data: CreateGoalRequest
): Goal {
  const now = new Date().toISOString()
  return {
    id: tempId,
    athleteId,
    title: data.title,
    startValue: data.startValue,
    currentValue: data.startValue,
    targetValue: data.targetValue,
    unit: data.unit,
    targetDate: data.targetDate,
    deadline: data.targetDate,
    status: 'active',
    progressPercentage: 0,
    lastUpdate: now,
    createdAt: now,
    updatedAt: now,
    metadata: { offlinePending: true },
  }
}

export async function appendOptimisticGoalToDashboardCache(
  athleteId: number,
  goal: Goal
): Promise<GoalsDashboardResponse | undefined> {
  const current = await loadGoalsDashboardCache(athleteId)
  if (!current) return undefined
  const next: GoalsDashboardResponse = {
    ...current,
    activeGoals: [...current.activeGoals.filter((g) => g.id !== goal.id), goal],
  }
  await saveGoalsDashboardCache(athleteId, next)
  return next
}

export async function patchGoalFieldsInDashboardCache(
  athleteId: number,
  goalId: number,
  patch: Partial<Goal>
): Promise<GoalsDashboardResponse | undefined> {
  const current = await loadGoalsDashboardCache(athleteId)
  if (!current) return undefined
  const activeGoals = current.activeGoals.map((g) =>
    g.id === goalId ? { ...g, ...patch } : g
  )
  const next = { ...current, activeGoals }
  await saveGoalsDashboardCache(athleteId, next)
  return next
}

export async function removeGoalFromDashboardCache(
  athleteId: number,
  goalId: number
): Promise<GoalsDashboardResponse | undefined> {
  const current = await loadGoalsDashboardCache(athleteId)
  if (!current) return undefined
  const next = {
    ...current,
    activeGoals: current.activeGoals.filter((g) => g.id !== goalId),
  }
  await saveGoalsDashboardCache(athleteId, next)
  return next
}

export async function applyGoalProgressInDashboardCache(
  athleteId: number,
  goalId: number,
  request: AddGoalProgressRequest
): Promise<GoalsDashboardResponse | undefined> {
  const current = await loadGoalsDashboardCache(athleteId)
  if (!current) return undefined
  const activeGoals = current.activeGoals.map((g) => {
    if (g.id !== goalId) return g
    const lastUpdate = request.date ?? new Date().toISOString()
    return {
      ...g,
      currentValue: request.currentValue,
      lastUpdate,
    }
  })
  const next = { ...current, activeGoals }
  await saveGoalsDashboardCache(athleteId, next)
  return next
}

export async function upsertPersonalRecordInDashboardCache(
  athleteId: number,
  record: PersonalRecordSummary
): Promise<GoalsDashboardResponse | undefined> {
  const current = await loadGoalsDashboardCache(athleteId)
  if (!current) return undefined
  const personalRecords = [
    ...current.personalRecords.filter((r) => r.id !== record.id),
    record,
  ].sort((a, b) => new Date(b.dateAchieved).getTime() - new Date(a.dateAchieved).getTime())
  const next = { ...current, personalRecords }
  await saveGoalsDashboardCache(athleteId, next)
  return next
}

export async function removePersonalRecordFromDashboardCache(
  athleteId: number,
  recordId: number
): Promise<GoalsDashboardResponse | undefined> {
  const current = await loadGoalsDashboardCache(athleteId)
  if (!current) return undefined
  const next = {
    ...current,
    personalRecords: current.personalRecords.filter((r) => r.id !== recordId),
  }
  await saveGoalsDashboardCache(athleteId, next)
  return next
}
