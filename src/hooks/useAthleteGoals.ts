import { goalsApi, personalRecordsApi } from '@/lib/api/goals'
import {
  applyGoalProgressInDashboardCache,
  appendOptimisticGoalToDashboardCache,
  buildOptimisticGoal,
  loadGoalDetailCache,
  loadGoalsCompletedCache,
  loadGoalsDashboardCache,
  patchGoalFieldsInDashboardCache,
  removeGoalFromDashboardCache,
  removePersonalRecordFromDashboardCache,
  saveGoalDetailCache,
  saveGoalsCompletedCache,
  saveGoalsDashboardCache,
  upsertPersonalRecordInDashboardCache,
} from '@/lib/offline/athletesOfflineCache'
import { enqueueAthletePendingOp } from '@/lib/offline/enqueueAthleteOp'
import { OFFLINE_NO_CACHE_CODE } from '@/lib/offline/offlineCacheErrors'
import type {
  AddGoalProgressRequest,
  CreateGoalRequest,
  CreatePersonalRecordRequest,
  Goal,
  GoalDetail,
  GoalProgressHistoryRecord,
  PersonalRecordSummary,
  UpdateGoalProgressHistoryRequest,
  UpdateGoalRequest,
  UpdateGoalStatusRequest,
  UpdatePersonalRecordRequest,
} from '@/types/api'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export const athleteGoalsKeys = {
  all: ['athlete-goals'] as const,
  dashboard: (athleteId: number) => [...athleteGoalsKeys.all, athleteId, 'dashboard'] as const,
  completedGoals: (athleteId: number) => [...athleteGoalsKeys.all, athleteId, 'completed-goals'] as const,
  detail: (athleteId: number, goalId: number) =>
    [...athleteGoalsKeys.all, athleteId, 'detail', goalId] as const,
  personalRecordsList: (athleteId: number) =>
    [...athleteGoalsKeys.all, athleteId, 'personal-records-list'] as const,
}

function updateGoalRequestToPartialGoal(data: UpdateGoalRequest): Partial<Goal> {
  const p: Partial<Goal> = {}
  if (data.title !== undefined) p.title = data.title
  if (data.startValue !== undefined) p.startValue = data.startValue
  if (data.targetValue !== undefined) p.targetValue = data.targetValue
  if (data.unit !== undefined) p.unit = data.unit
  if (data.targetDate !== undefined) {
    p.targetDate = data.targetDate
    p.deadline = data.targetDate
  }
  if (data.notes !== undefined) p.description = data.notes
  return p
}

function useInvalidateAthleteGoals() {
  const queryClient = useQueryClient()

  return async (athleteId: number, goalId?: number | null) => {
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      await queryClient.refetchQueries({ queryKey: athleteGoalsKeys.dashboard(athleteId) })
      await queryClient.refetchQueries({ queryKey: athleteGoalsKeys.completedGoals(athleteId) })
      await queryClient.refetchQueries({ queryKey: athleteGoalsKeys.personalRecordsList(athleteId) })
      if (goalId) {
        await queryClient.refetchQueries({ queryKey: athleteGoalsKeys.detail(athleteId, goalId) })
      }
      return
    }
    const dash = await loadGoalsDashboardCache(athleteId)
    if (dash) queryClient.setQueryData(athleteGoalsKeys.dashboard(athleteId), dash)
    const completed = await loadGoalsCompletedCache(athleteId)
    if (completed) queryClient.setQueryData(athleteGoalsKeys.completedGoals(athleteId), completed)
    if (goalId) {
      const detail = await loadGoalDetailCache(athleteId, goalId)
      if (detail) queryClient.setQueryData(athleteGoalsKeys.detail(athleteId, goalId), detail)
    }
  }
}

export function useAthleteGoalsDashboard(athleteId: number) {
  return useQuery({
    queryKey: athleteGoalsKeys.dashboard(athleteId),
    queryFn: async () => {
      if (typeof navigator !== 'undefined' && navigator.onLine) {
        const data = await goalsApi.getDashboard(athleteId)
        await saveGoalsDashboardCache(athleteId, data)
        return data
      }
      const cached = await loadGoalsDashboardCache(athleteId)
      if (!cached) throw new Error(OFFLINE_NO_CACHE_CODE)
      return cached
    },
    enabled: Number.isFinite(athleteId) && athleteId > 0,
    staleTime: 0,
  })
}

export function useCompletedGoals(athleteId: number, enabled: boolean) {
  return useQuery({
    queryKey: athleteGoalsKeys.completedGoals(athleteId),
    queryFn: async () => {
      if (typeof navigator !== 'undefined' && navigator.onLine) {
        const data = await goalsApi.getCompletedGoals(athleteId)
        await saveGoalsCompletedCache(athleteId, data)
        return data
      }
      const cached = await loadGoalsCompletedCache(athleteId)
      return cached ?? []
    },
    enabled: Number.isFinite(athleteId) && athleteId > 0 && enabled,
    staleTime: 0,
  })
}

export function useGoalDetails(athleteId: number, goalId: number | null) {
  return useQuery({
    queryKey: athleteGoalsKeys.detail(athleteId, goalId ?? 0),
    queryFn: async () => {
      if (typeof navigator !== 'undefined' && navigator.onLine) {
        const data = await goalsApi.getById(athleteId, goalId as number)
        await saveGoalDetailCache(athleteId, goalId as number, data)
        return data
      }
      const cached = await loadGoalDetailCache(athleteId, goalId as number)
      if (!cached) throw new Error(OFFLINE_NO_CACHE_CODE)
      return cached
    },
    enabled: Number.isFinite(athleteId) && athleteId > 0 && goalId !== null,
    staleTime: 0,
  })
}

export function useAthletePersonalRecordsList(athleteId: number, enabled: boolean) {
  return useQuery({
    queryKey: athleteGoalsKeys.personalRecordsList(athleteId),
    queryFn: async () => {
      if (typeof navigator !== 'undefined' && navigator.onLine) {
        try {
          return await personalRecordsApi.getByAthleteId(athleteId)
        } catch {
          const dash = await loadGoalsDashboardCache(athleteId)
          return dash?.personalRecords ?? []
        }
      }
      const dash = await loadGoalsDashboardCache(athleteId)
      return dash?.personalRecords ?? []
    },
    enabled: Number.isFinite(athleteId) && athleteId > 0 && enabled,
    retry: 1,
    staleTime: 0,
  })
}

export function useCreateGoal(athleteId: number) {
  const invalidate = useInvalidateAthleteGoals()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreateGoalRequest) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        const tempGoalId = -Math.floor(Math.random() * 1e9)
        await enqueueAthletePendingOp({
          kind: 'goal_create',
          athleteId,
          data,
          tempGoalId,
        })
        const opt = buildOptimisticGoal(tempGoalId, athleteId, data)
        await appendOptimisticGoalToDashboardCache(athleteId, opt)
        return opt
      }
      return goalsApi.create(athleteId, data)
    },
    onSuccess: async (_, __) => {
      if (typeof navigator !== 'undefined' && navigator.onLine) {
        await invalidate(athleteId)
      } else {
        const dash = await loadGoalsDashboardCache(athleteId)
        if (dash) queryClient.setQueryData(athleteGoalsKeys.dashboard(athleteId), dash)
      }
    },
  })
}

export function useUpdateGoal(athleteId: number) {
  const invalidate = useInvalidateAthleteGoals()

  return useMutation({
    mutationFn: async ({ goalId, data }: { goalId: number; data: UpdateGoalRequest }) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        await enqueueAthletePendingOp({ kind: 'goal_update', athleteId, goalId, data })
        const patch = updateGoalRequestToPartialGoal(data)
        await patchGoalFieldsInDashboardCache(athleteId, goalId, patch)
        return {} as Goal
      }
      return goalsApi.update(athleteId, goalId, data)
    },
    onSuccess: async (_, variables) => {
      await invalidate(athleteId, variables.goalId)
    },
  })
}

export function useDeleteGoal(athleteId: number) {
  const invalidate = useInvalidateAthleteGoals()

  return useMutation({
    mutationFn: async (goalId: number) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        await enqueueAthletePendingOp({ kind: 'goal_delete', athleteId, goalId })
        await removeGoalFromDashboardCache(athleteId, goalId)
        return { success: true }
      }
      return goalsApi.delete(athleteId, goalId)
    },
    onSuccess: async (_, goalId) => {
      await invalidate(athleteId, goalId)
    },
  })
}

export function useAddGoalProgress(athleteId: number) {
  const invalidate = useInvalidateAthleteGoals()

  return useMutation({
    mutationFn: async ({ goalId, data }: { goalId: number; data: AddGoalProgressRequest }) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        await enqueueAthletePendingOp({
          kind: 'goal_progress_add',
          athleteId,
          goalId,
          data,
        })
        await applyGoalProgressInDashboardCache(athleteId, goalId, data)
        return { success: true }
      }
      return goalsApi.addProgress(goalId, data)
    },
    onSuccess: async (_, variables) => {
      await invalidate(athleteId, variables.goalId)
    },
  })
}

export function useUpdateGoalProgressHistory(athleteId: number) {
  const invalidate = useInvalidateAthleteGoals()

  return useMutation({
    mutationFn: async ({
      goalId,
      historyId,
      data,
    }: {
      goalId: number
      historyId: number
      data: UpdateGoalProgressHistoryRequest
    }) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        await enqueueAthletePendingOp({
          kind: 'goal_progress_patch',
          athleteId,
          goalId,
          historyId,
          data,
        })
        return {} as GoalProgressHistoryRecord
      }
      return goalsApi.updateProgressHistoryForAthlete(athleteId, goalId, historyId, data)
    },
    onSuccess: async (_, variables) => {
      await invalidate(athleteId, variables.goalId)
    },
  })
}

export function useUpdateGoalStatus(athleteId: number) {
  const invalidate = useInvalidateAthleteGoals()

  return useMutation({
    mutationFn: async ({ goalId, data }: { goalId: number; data: UpdateGoalStatusRequest }) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        await enqueueAthletePendingOp({ kind: 'goal_status', athleteId, goalId, data })
        await patchGoalFieldsInDashboardCache(athleteId, goalId, { status: data.status })
        return {} as GoalDetail
      }
      return goalsApi.updateStatus(goalId, data)
    },
    onSuccess: async (_, variables) => {
      await invalidate(athleteId, variables.goalId)
    },
  })
}

export function useCreatePersonalRecord(athleteId: number) {
  const invalidate = useInvalidateAthleteGoals()

  return useMutation({
    mutationFn: (data: CreatePersonalRecordRequest) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        throw new Error('Criar recorde pessoal requer internet.')
      }
      return personalRecordsApi.create(athleteId, data)
    },
    onSuccess: async () => {
      await invalidate(athleteId)
    },
  })
}

export function useUpdatePersonalRecord(athleteId: number) {
  const invalidate = useInvalidateAthleteGoals()

  return useMutation({
    mutationFn: async ({
      recordId,
      data,
    }: {
      recordId: number
      data: UpdatePersonalRecordRequest
    }) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        await enqueueAthletePendingOp({ kind: 'pr_update', athleteId, recordId, data })
        const dash = await loadGoalsDashboardCache(athleteId)
        const prev = dash?.personalRecords.find((r) => r.id === recordId)
        if (!prev) {
          throw new Error('Recorde não encontrado no cache offline.')
        }
        const merged: PersonalRecordSummary = {
          ...prev,
          ...data,
          title: data.title ?? prev.title,
          value: data.value ?? prev.value,
          unit: data.unit ?? prev.unit,
          dateAchieved: data.dateAchieved ?? prev.dateAchieved,
          notes: data.notes !== undefined ? data.notes : prev.notes,
        }
        await upsertPersonalRecordInDashboardCache(athleteId, merged)
        return merged
      }
      return personalRecordsApi.update(athleteId, recordId, data)
    },
    onSuccess: async () => {
      await invalidate(athleteId)
    },
  })
}

export function useDeletePersonalRecord(athleteId: number) {
  const invalidate = useInvalidateAthleteGoals()

  return useMutation({
    mutationFn: async (recordId: number) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        await enqueueAthletePendingOp({ kind: 'pr_delete', athleteId, recordId })
        await removePersonalRecordFromDashboardCache(athleteId, recordId)
        return { success: true }
      }
      return personalRecordsApi.delete(athleteId, recordId)
    },
    onSuccess: async () => {
      await invalidate(athleteId)
    },
  })
}
