/**
 * Tipos base da API do AdapTreino
 * Baseado na especificação OpenAPI 3.1.0
 */

// ============================================
// AUTH TYPES
// ============================================

export interface User {
  id: string
  email: string
  name: string
  image: string | null
}

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  accessToken: string
  user: User
}

export interface RefreshTokenResponse {
  ok: boolean
  accessToken?: string
}

// ============================================
// ATHLETE TYPES
// ============================================

export type Gender = 'male' | 'female' | 'other'

export interface AthleteSport {
  id: number
  name: string
  isMain: boolean
}

export interface Athlete {
  id: number
  name: string
  photo: string | null
  birthDate: string | null
  gender: Gender | null
  height: number | null
  weight: number | null
  notes: string | null
  createdAt: string
  age: number | null
  sports: AthleteSport[]
}

export interface CreateAthleteRequest {
  name: string
  photo?: string | null
  birthDate?: string
  gender?: Gender
  height?: number
  weight?: number
  notes?: string
}

export type UpdateAthleteRequest = Partial<CreateAthleteRequest>

// ============================================
// SPORT TYPES
// ============================================

export interface Sport {
  id: number
  name: string
}

export interface CreateSportRequest {
  name: string
}

// ============================================
// GOAL TYPES
// ============================================

export type GoalStatus = 'active' | 'completed' | 'expired'

export interface Goal {
  id: number
  athleteId: number
  title: string
  description: string | null
  targetValue: number
  currentValue: number
  unit: string
  deadline: string | null
  status: GoalStatus
  metadata: Record<string, unknown>
  createdAt: string
}

export interface CreateGoalRequest {
  title: string
  description?: string
  targetValue: number
  currentValue?: number
  unit: string
  deadline?: string
  metadata?: Record<string, unknown>
}

export type UpdateGoalRequest = Partial<CreateGoalRequest>

export interface AddGoalProgressRequest {
  value: number
  date?: string
  notes?: string
  updateCurrentValue?: boolean
}

export interface UpdateGoalStatusRequest {
  status: GoalStatus
}

// ============================================
// TRAINING MODEL TYPES
// ============================================

export type FieldType = 'text' | 'number' | 'date' | 'boolean' | 'choice'

export interface TrainingModelField {
  id: string
  key: string
  label: string
  fieldType: FieldType
  unit: string | null
  sortOrder: number
  isRequired: boolean
}

export interface TrainingModel {
  id: number
  name: string
  description: string | null
  sportId: number
  sport: Sport
  fields: TrainingModelField[]
}

export interface CreateTrainingModelRequest {
  name: string
  description?: string
  sportId: number
}

export type UpdateTrainingModelRequest = Partial<CreateTrainingModelRequest>

// ============================================
// ATHLETE GROUP TYPES
// ============================================

export interface AthleteGroupMember {
  athlete: {
    id: number
    name: string
    photo: string | null
  }
}

export interface AthleteGroup {
  id: number
  name: string
  description: string | null
  createdAt: string
  members: AthleteGroupMember[]
}

export interface CreateAthleteGroupRequest {
  name: string
  description?: string
  athleteIds: number[]
}

export type UpdateAthleteGroupRequest = Partial<CreateAthleteGroupRequest>

// ============================================
// TRAINING TYPES (COMPLEMENTAR)
// ============================================

export type TrainingStatus = 'draft' | 'active' | 'completed'

export interface Training {
  id: number
  athleteId: number
  modelId: number
  date: string
  status: TrainingStatus
  exercises: Record<string, unknown>[] // TODO: Tipar baseado no TrainingModelField
  createdAt: string
  updatedAt: string
}

export interface CreateTrainingRequest {
  athleteId: number
  modelId: number
  date?: string
  status?: TrainingStatus
  exercises?: Record<string, unknown>[]
}

export type UpdateTrainingRequest = Partial<CreateTrainingRequest>

// ============================================
// API RESPONSE WRAPPERS
// ============================================

export interface ApiSuccessResponse<T> {
  success: true
  data: T
}

export interface ApiErrorResponse {
  error: string
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse
