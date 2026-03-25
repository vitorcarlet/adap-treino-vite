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
  /** Ex.: `admin` — exposto pela sessão Better Auth quando configurado no backend */
  role?: string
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

export interface AthleteAttachment {
  id: number
  documentId: number
  filePath: string
  fileType: string
  fileSize: number
  fileName: string
  createdAt: string
}

/** @deprecated Use AthleteAttachment instead */
export type AthleteDocument = AthleteAttachment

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
  attachments?: AthleteAttachment[]
  /** @deprecated Use attachments instead */
  documents?: AthleteAttachment[]
  /** @deprecated Use attachments instead */
  pendingDocuments?: AthleteAttachment[]
}

export interface CreateAthleteRequest {
  name: string
  photo?: string | null
  age?: number
  birthDate?: string
  gender?: Gender
  height?: number
  weight?: number
  notes?: string
  sportIds?: number[]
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

export type UpdateSportRequest = Partial<CreateSportRequest>

// ============================================
// GOAL TYPES
// ============================================

export type GoalStatus = 'active' | 'completed' | 'expired'

export type GoalUnit = 'kg' | 'km' | 'm' | 'min' | 'rep' | 'un'

export interface Goal {
  id: number
  athleteId: number
  title: string
  description?: string | null
  strategyNotes?: string | null
  startValue: number | null
  currentValue: number | null
  targetValue: number
  unit: GoalUnit | string
  deadline?: string | null
  targetDate: string | null
  startDate?: string | null
  status: GoalStatus
  metadata?: Record<string, unknown> | null
  progressPercentage: number
  lastUpdate: string
  createdAt?: string
  updatedAt?: string
}

export interface GoalHistoryEntry {
  id: number
  value: number
  notes?: string | null
  date: string
}

export interface GoalDetail extends Goal {
  history: GoalHistoryEntry[]
}

export interface GoalTimelineEntry {
  id: number
  title: string
  status: GoalStatus
  date: string
}

export interface PersonalRecordSummary {
  id: number
  title: string
  value: number
  unit: GoalUnit | string
  dateAchieved: string
  notes?: string | null
}

export interface GoalsDashboardResponse {
  athlete: Pick<Athlete, 'id' | 'name'>
  activeGoals: Goal[]
  history: GoalTimelineEntry[]
  personalRecords: PersonalRecordSummary[]
}

export interface CreateGoalRequest {
  title: string
  startValue: number
  targetValue: number
  unit: GoalUnit | string
  targetDate: string
  notes?: string
}

export type UpdateGoalRequest = Partial<CreateGoalRequest>

export interface AddGoalProgressRequest {
  currentValue: number
  date?: string
  notes?: string
}

/** PATCH .../progress/:historyId — pelo menos um campo */
export interface UpdateGoalProgressHistoryRequest {
  date?: string
  dateRecorded?: string
  notes?: string | null
}

/** Resposta do PATCH de registro de progresso (goalHistory) */
export interface GoalProgressHistoryRecord {
  id: number
  goalId?: number
  currentValue: number
  /** Espelha dateRecorded conforme API */
  date: string
  dateRecorded?: string
  notes?: string | null
}

export interface UpdateGoalStatusRequest {
  status: GoalStatus
}

export interface CreatePersonalRecordRequest {
  title: string
  value: number
  unit: GoalUnit | string
  dateAchieved: string
  notes?: string
}

export type UpdatePersonalRecordRequest = Partial<CreatePersonalRecordRequest>

// ============================================
// TRAINING MODEL TYPES
// ============================================

export type TrainingModelFormType = 'general' | 'athlete'

export type TrainingModelFieldType =
  | 'text'
  | 'number'
  | 'date'
  | 'boolean'
  | 'choice'
  | 'multiple-choice'
  | 'group'
  | 'expandable-boolean'

export type FieldType = TrainingModelFieldType

export interface TrainingModelFieldOption {
  id: string
  label: string
}

export interface TrainingModelFieldConfig {
  isRequired?: boolean
  formType?: TrainingModelFormType
  min?: number
  max?: number
  options?: TrainingModelFieldOption[]
  [key: string]: unknown
}

export interface TrainingModelField {
  id: string
  key: string
  label: string
  fieldType: TrainingModelFieldType
  unit: string | null
  sortOrder: number
  isRequired: boolean
  formType: TrainingModelFormType
  parentId: string | null
  config?: TrainingModelFieldConfig | null
}

export interface TrainingModelSummary {
  id: number
  name: string
  description: string | null
  sportId: number
  sport: Sport
  fields?: TrainingModelField[]
  _count?: {
    fields: number
  }
}

export interface TrainingModel extends TrainingModelSummary {
  fields: TrainingModelField[]
}

export interface CreateTrainingModelRequest {
  name: string
  description?: string
  sportId: number
}

export type UpdateTrainingModelRequest = Partial<CreateTrainingModelRequest>

/** Body do POST /api/training-models/:modelId/fields — o id do modelo vem na URL, não no JSON */
export interface CreateTrainingModelFieldBody {
  key: string
  label: string
  fieldType: TrainingModelFieldType
  unit?: string
  sortOrder: number
  isRequired: boolean
  formType: TrainingModelFormType
  parentId?: number | null
  config?: Omit<TrainingModelFieldConfig, 'isRequired' | 'formType'>
}

/** @deprecated Preferir {@link CreateTrainingModelFieldBody} + id na URL */
export interface CreateTrainingModelFieldRequest extends CreateTrainingModelFieldBody {
  trainingModelId: number
}

export interface UpdateTrainingModelFieldRequest {
  label?: string
  fieldType?: TrainingModelFieldType
  unit?: string
  sortOrder?: number
  isRequired?: boolean
  formType?: TrainingModelFormType
  config?: Omit<TrainingModelFieldConfig, 'isRequired' | 'formType'>
}

export interface ReorderTrainingModelFieldRequest {
  id: number
  sortOrder: number
}

// ============================================
// ADMIN REPORTS (GET /api/admin/reports/*)
// ============================================

export type AdminReportResource = 'trainings' | 'goals' | 'personal-records'

export interface AdminReportMeta {
  generatedAt: string
  from: string
  to: string
}

export interface AdminTrainingReportParticipant {
  id: number
  name: string
}

export interface AdminTrainingReportRow {
  id: number
  date: string
  sportName: string
  modelName: string
  participants: AdminTrainingReportParticipant[]
  duration: number
  status: string
}

export interface AdminTrainingsReportJson extends AdminReportMeta {
  data: AdminTrainingReportRow[]
}

export interface AdminGoalsReportJson extends AdminReportMeta {
  athleteIdFilter: number | null
  data: unknown[]
}

export interface AdminPersonalRecordsReportJson extends AdminReportMeta {
  data: unknown[]
}

export interface AdminReportQueryParams {
  from?: string
  to?: string
  /** Padrão `json` na API quando omitido */
  format?: 'json' | 'csv' | 'pdf'
  /** Apenas relatório de metas */
  athleteId?: number
}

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
  name?: string | null
  modelName: number
  participants: {
    id: number
    name: string
    photo?: string
  }[]
  data: Record<string, unknown>
  date: string
  status: TrainingStatus
  duration: number
}

export interface CreateTrainingRequest {
  athleteIds: number[]
  modelId: number
  date?: string
  status?: TrainingStatus
  exercises?: Record<string, unknown>[]
}

export type UpdateTrainingRequest = Partial<CreateTrainingRequest> & {
  /** Corpo JSON do treino (valores preenchidos, snapshot, tempos, etc.) */
  data?: Record<string, unknown>
}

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
