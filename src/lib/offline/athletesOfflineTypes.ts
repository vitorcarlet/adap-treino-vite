import type {
  AddGoalProgressRequest,
  CreateGoalRequest,
  CreatePersonalRecordRequest,
  UpdateAthleteRequest,
  UpdateGoalProgressHistoryRequest,
  UpdateGoalRequest,
  UpdateGoalStatusRequest,
  UpdatePersonalRecordRequest,
} from '@/types/api'

export type AthletePendingPayload =
  | { kind: 'athlete_update'; athleteId: number; data: UpdateAthleteRequest }
  | { kind: 'goal_create'; athleteId: number; data: CreateGoalRequest; tempGoalId: number }
  | { kind: 'goal_update'; athleteId: number; goalId: number; data: UpdateGoalRequest }
  | { kind: 'goal_delete'; athleteId: number; goalId: number }
  | {
      kind: 'goal_progress_add'
      athleteId: number
      goalId: number
      data: AddGoalProgressRequest
    }
  | {
      kind: 'goal_progress_patch'
      athleteId: number
      goalId: number
      historyId: number
      data: UpdateGoalProgressHistoryRequest
    }
  | { kind: 'goal_status'; athleteId: number; goalId: number; data: UpdateGoalStatusRequest }
  | { kind: 'pr_create'; athleteId: number; data: CreatePersonalRecordRequest }
  | { kind: 'pr_update'; athleteId: number; recordId: number; data: UpdatePersonalRecordRequest }
  | { kind: 'pr_delete'; athleteId: number; recordId: number }
