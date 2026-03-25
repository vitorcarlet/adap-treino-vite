import { ActiveGoalsSection } from '@/components/athletes/goals/ActiveGoalsSection'
import { AthleteGoalsTabs, type AthleteGoalsTab } from '@/components/athletes/goals/AthleteGoalsTabs'
import { ConfirmDialog } from '@/components/athletes/goals/ConfirmDialog'
import { GoalDetailsDialog } from '@/components/athletes/goals/GoalDetailsDialog'
import { GoalProgressHistoryEditDialog } from '@/components/athletes/goals/GoalProgressHistoryEditDialog'
import { GoalFormDialog } from '@/components/athletes/goals/GoalFormDialog'
import { GoalHistoryTimeline } from '@/components/athletes/goals/GoalHistoryTimeline'
import { GoalProgressDialog } from '@/components/athletes/goals/GoalProgressDialog'
import { PersonalRecordFormDialog } from '@/components/athletes/goals/PersonalRecordFormDialog'
import { PersonalRecordsSection } from '@/components/athletes/goals/PersonalRecordsSection'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { FloatingActionButton } from '@/components/ui/floating-action-button'
import {
  athleteGoalsKeys,
  useAddGoalProgress,
  useAthleteGoalsDashboard,
  useAthletePersonalRecordsList,
  useCompletedGoals,
  useCreateGoal,
  useCreatePersonalRecord,
  useDeleteGoal,
  useDeletePersonalRecord,
  useGoalDetails,
  useUpdateGoal,
  useUpdateGoalProgressHistory,
  useUpdateGoalStatus,
  useUpdatePersonalRecord,
} from '@/hooks/useAthleteGoals'
import { useAthlete } from '@/hooks/useAthletes'
import { isOfflineNoCacheError, offlineNoCacheUserMessage } from '@/lib/offline/offlineCacheErrors'
import type {
  GoalFormValues,
  GoalProgressFormValues,
  GoalProgressHistoryEditFormValues,
  PersonalRecordFormValues,
} from '@/schemas/athleteGoalsSchema'
import type {
  GoalHistoryEntry,
  GoalsDashboardResponse,
  GoalTimelineEntry,
  PersonalRecordSummary,
} from '@/types/api'
import { datetimeLocalToIso } from '@/utils/goalFormatters'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

export default function AthleteGoals() {
  const params = useParams()
  const navigate = useNavigate()
  const athleteId = Number(params.id)

  const [currentTab, setCurrentTab] = useState<AthleteGoalsTab>('active')
  const [newGoalOpen, setNewGoalOpen] = useState(false)
  const [editGoalOpen, setEditGoalOpen] = useState(false)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [progressOpen, setProgressOpen] = useState(false)
  const [deleteGoalOpen, setDeleteGoalOpen] = useState(false)
  const [newRecordOpen, setNewRecordOpen] = useState(false)
  const [editRecordOpen, setEditRecordOpen] = useState(false)
  const [deleteRecordOpen, setDeleteRecordOpen] = useState(false)
  const [selectedGoalId, setSelectedGoalId] = useState<number | null>(null)
  const [selectedRecord, setSelectedRecord] = useState<PersonalRecordSummary | null>(null)
  const [editHistoryEntry, setEditHistoryEntry] = useState<GoalHistoryEntry | null>(null)

  const queryClient = useQueryClient()
  const athleteQuery = useAthlete(athleteId)
  const dashboardQuery = useAthleteGoalsDashboard(athleteId)
  const { refetch: refetchDashboard } = dashboardQuery
  const completedGoalsQuery = useCompletedGoals(athleteId, currentTab === 'history')
  const personalRecordsListQuery = useAthletePersonalRecordsList(athleteId, currentTab === 'records')
  const goalDetailsQuery = useGoalDetails(athleteId, selectedGoalId)

  const prevTabRef = useRef<AthleteGoalsTab | null>(null)
  /** Ao trocar entre Metas ativas / Histórico, atualiza listas (GET goals sem completed + GET goals/completed) */
  useEffect(() => {
    if (!Number.isFinite(athleteId) || athleteId <= 0) return
    const prev = prevTabRef.current
    prevTabRef.current = currentTab
    if (prev === null) return
    if ((currentTab === 'active' || currentTab === 'history') && prev !== currentTab) {
      void refetchDashboard()
      void queryClient.invalidateQueries({ queryKey: athleteGoalsKeys.completedGoals(athleteId) })
    }
  }, [athleteId, currentTab, queryClient, refetchDashboard])

  const createGoal = useCreateGoal(athleteId)
  const updateGoal = useUpdateGoal(athleteId)
  const deleteGoal = useDeleteGoal(athleteId)
  const addGoalProgress = useAddGoalProgress(athleteId)
  const updateGoalStatus = useUpdateGoalStatus(athleteId)
  const createPersonalRecord = useCreatePersonalRecord(athleteId)
  const updatePersonalRecord = useUpdatePersonalRecord(athleteId)
  const deletePersonalRecord = useDeletePersonalRecord(athleteId)
  const updateGoalProgressHistory = useUpdateGoalProgressHistory(athleteId)

  const dashboard = dashboardQuery.data
  const goalDetails = goalDetailsQuery.data
  const athlete = athleteQuery.data

  /** Linha do tempo da aba Histórico: metas concluídas (GET .../goals/completed), ordenadas no backend */
  const historyFromCompleted = useMemo<GoalTimelineEntry[]>(() => {
    const list = completedGoalsQuery.data
    if (!list?.length) return []
    return list.map((g) => ({
      id: g.id,
      title: g.title,
      status: 'completed' as const,
      date: g.updatedAt ?? g.lastUpdate ?? '',
    }))
  }, [completedGoalsQuery.data])

  const normalizedDashboard = useMemo<GoalsDashboardResponse | null>(() => {
    if (!Number.isFinite(athleteId) || athleteId <= 0) return null

    const fromDashboard = dashboard?.personalRecords ?? []
    /** Na aba Recordes: GET /api/athletes/:id/personal-records; loading/erro usa lista do dashboard */
    const personalRecords =
      currentTab === 'records' && personalRecordsListQuery.data !== undefined
        ? personalRecordsListQuery.data
        : fromDashboard

    /** GET /api/athletes/:id/goals — só active/expired; concluídas vêm de historyFromCompleted na aba Histórico */
    const historyTimeline =
      currentTab === 'history' ? historyFromCompleted : (dashboard?.history ?? [])

    return {
      athlete:
        dashboard?.athlete ??
        (athlete
          ? {
              id: athlete.id,
              name: athlete.name,
            }
          : {
              id: athleteId,
              name: '',
            }),
      activeGoals: dashboard?.activeGoals ?? [],
      history: historyTimeline,
      personalRecords,
    }
  }, [
    athlete,
    athleteId,
    currentTab,
    dashboard,
    historyFromCompleted,
    personalRecordsListQuery.data,
  ])

  const headerTitle = useMemo(() => {
    const athleteName = athlete?.name ?? dashboard?.athlete?.name

    if (currentTab === 'records') return 'Recordes Pessoais'
    if (currentTab === 'history') return 'Historico'
    return athleteName ? `Metas de ${athleteName}` : 'Metas'
  }, [athlete?.name, currentTab, dashboard?.athlete?.name])

  const headerDescription = useMemo(() => {
    if (currentTab === 'records') return 'Momentos mais marcantes'
    if (currentTab === 'history') return 'Metas alcancadas (mais recentes primeiro)'
    return 'Acompanhe as metas em andamento'
  }, [currentTab])

  const selectedGoalSummary = useMemo(() => {
    if (selectedGoalId == null) return undefined
    const fromActive = normalizedDashboard?.activeGoals.find((g) => g.id === selectedGoalId)
    if (fromActive) return fromActive
    return completedGoalsQuery.data?.find((g) => g.id === selectedGoalId)
  }, [selectedGoalId, normalizedDashboard?.activeGoals, completedGoalsQuery.data])

  const listLoading = currentTab === 'history' ? completedGoalsQuery.isLoading : dashboardQuery.isLoading
  const listError = currentTab === 'history' ? completedGoalsQuery.error : dashboardQuery.error

  function getErrorMessage(error: unknown, fallback: string) {
    return error instanceof Error ? error.message : fallback
  }

  async function handleCreateGoal(values: GoalFormValues) {
    try {
      await createGoal.mutateAsync({
        title: values.title.trim(),
        startValue: values.startValue,
        targetValue: values.targetValue,
        unit: values.unit,
        targetDate: values.targetDate,
        notes: values.notes?.trim() || undefined,
      })
      toast.success('Meta criada com sucesso!')
    } catch (error) {
      toast.error(getErrorMessage(error, 'Nao foi possivel criar a meta.'))
      throw error
    }
  }

  async function handleEditGoal(values: GoalFormValues) {
    if (!selectedGoalId) throw new Error('Meta nao selecionada.')

    try {
      await updateGoal.mutateAsync({
        goalId: selectedGoalId,
        data: {
          title: values.title.trim(),
          startValue: values.startValue,
          targetValue: values.targetValue,
          unit: values.unit,
          targetDate: values.targetDate,
          notes: values.notes?.trim() || undefined,
        },
      })
      toast.success('Meta editada com sucesso!')
    } catch (error) {
      toast.error(getErrorMessage(error, 'Nao foi possivel editar a meta.'))
      throw error
    }
  }

  async function handleDeleteGoal() {
    if (!selectedGoalId) return

    try {
      await deleteGoal.mutateAsync(selectedGoalId)
      toast.success('Meta excluida com sucesso!')
      setDeleteGoalOpen(false)
      setDetailsOpen(false)
      setSelectedGoalId(null)
    } catch (error) {
      toast.error(getErrorMessage(error, 'Nao foi possivel excluir a meta.'))
    }
  }

  async function handleGoalProgress(values: GoalProgressFormValues) {
    if (!selectedGoalId) throw new Error('Meta nao selecionada.')

    try {
      await addGoalProgress.mutateAsync({
        goalId: selectedGoalId,
        data: {
          currentValue: values.currentValue,
          notes: values.notes?.trim() || undefined,
        },
      })
      toast.success('Progresso atualizado!')
    } catch (error) {
      toast.error(getErrorMessage(error, 'Nao foi possivel registrar o progresso.'))
      throw error
    }
  }

  async function handleCompleteGoal() {
    if (!selectedGoalId) return

    try {
      await updateGoalStatus.mutateAsync({
        goalId: selectedGoalId,
        data: { status: 'completed' },
      })
      toast.success('Meta concluida!')
      setDetailsOpen(false)
    } catch (error) {
      toast.error(getErrorMessage(error, 'Nao foi possivel concluir a meta.'))
    }
  }

  async function handleCreateRecord(values: PersonalRecordFormValues) {
    try {
      await createPersonalRecord.mutateAsync({
        title: values.title.trim(),
        value: values.value,
        unit: values.unit,
        dateAchieved: values.dateAchieved,
        notes: values.notes?.trim() || undefined,
      })
      toast.success('Recorde criado com sucesso!')
    } catch (error) {
      toast.error(getErrorMessage(error, 'Nao foi possivel criar o recorde.'))
      throw error
    }
  }

  async function handleEditRecord(values: PersonalRecordFormValues) {
    if (!selectedRecord) throw new Error('Recorde nao selecionado.')

    try {
      await updatePersonalRecord.mutateAsync({
        recordId: selectedRecord.id,
        data: {
          title: values.title.trim(),
          value: values.value,
          unit: values.unit,
          dateAchieved: values.dateAchieved,
          notes: values.notes?.trim() || undefined,
        },
      })
      toast.success('Recorde editado com sucesso!')
    } catch (error) {
      toast.error(getErrorMessage(error, 'Nao foi possivel editar o recorde.'))
      throw error
    }
  }

  async function handleDeleteRecord() {
    if (!selectedRecord) return

    try {
      await deletePersonalRecord.mutateAsync(selectedRecord.id)
      toast.success('Recorde excluido com sucesso!')
      setDeleteRecordOpen(false)
      setSelectedRecord(null)
    } catch (error) {
      toast.error(getErrorMessage(error, 'Nao foi possivel excluir o recorde.'))
    }
  }

  async function handleEditHistoryEntry(values: GoalProgressHistoryEditFormValues) {
    if (!selectedGoalId || !editHistoryEntry) return

    try {
      const notesTrimmed = (values.notes ?? '').trim()
      await updateGoalProgressHistory.mutateAsync({
        goalId: selectedGoalId,
        historyId: editHistoryEntry.id,
        data: {
          date: datetimeLocalToIso(values.dateRecorded),
          notes: notesTrimmed === '' ? null : notesTrimmed,
        },
      })
      toast.success('Registro atualizado!')
      setEditHistoryEntry(null)
    } catch (error) {
      toast.error(getErrorMessage(error, 'Nao foi possivel atualizar o registro.'))
    }
  }

  function handleSelectGoal(goalId: number) {
    setSelectedGoalId(goalId)
    setDetailsOpen(true)
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-4 pb-32 text-gray-900 dark:bg-slate-950 dark:text-white">
      <div className="mx-auto max-w-3xl">
        <div className="mb-4 flex items-center gap-2">
          <Button
            size="icon"
            variant="ghost"
            onClick={() => navigate(`/dashboard/athletes/${athleteId}`)}
            aria-label="Voltar"
            className="text-gray-900 hover:bg-gray-200 dark:text-white dark:hover:bg-gray-800"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={2.25} />
          </Button>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold text-gray-900 dark:text-white">{headerTitle}</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">{headerDescription}</p>
          </div>
        </div>

        {!Number.isFinite(athleteId) || athleteId <= 0 ? (
          <Card className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
            <CardContent className="p-6 text-sm text-red-500">Atleta invalido.</CardContent>
          </Card>
        ) : null}

        {Number.isFinite(athleteId) && athleteId > 0 ? (
          <>
            {listLoading ? (
              <div className="flex justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              </div>
            ) : null}

            {listError ? (
              <Card className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
                <CardContent
                  className={
                    isOfflineNoCacheError(listError)
                      ? 'p-6 text-sm text-amber-800 dark:text-amber-200'
                      : 'p-6 text-sm text-red-500'
                  }
                >
                  {isOfflineNoCacheError(listError)
                    ? offlineNoCacheUserMessage()
                    : listError instanceof Error
                      ? listError.message
                      : 'Nao foi possivel carregar as metas do atleta.'}
                </CardContent>
              </Card>
            ) : null}

            {!listLoading && !listError && normalizedDashboard ? (
              <div className="space-y-4">
                {currentTab === 'records' ? (
                  <PersonalRecordsSection
                    records={normalizedDashboard.personalRecords}
                    onCreateRecord={() => setNewRecordOpen(true)}
                    onEditRecord={(record) => {
                      setSelectedRecord(record)
                      setEditRecordOpen(true)
                    }}
                    onDeleteRecord={(record) => {
                      setSelectedRecord(record)
                      setDeleteRecordOpen(true)
                    }}
                  />
                ) : null}

                {currentTab === 'history' ? (
                  <GoalHistoryTimeline history={normalizedDashboard.history} onSelectGoal={handleSelectGoal} />
                ) : null}

                {currentTab === 'active' ? (
                  <ActiveGoalsSection
                    goals={normalizedDashboard.activeGoals}
                    onSelectGoal={handleSelectGoal}
                    onCreateGoal={() => setNewGoalOpen(true)}
                  />
                ) : null}
              </div>
            ) : null}
          </>
        ) : null}
      </div>

      <AthleteGoalsTabs value={currentTab} onChange={setCurrentTab} />

      {currentTab !== 'history' ? (
        <FloatingActionButton
          label="Nova meta"
          onClick={() => {
            if (currentTab === 'records') {
              setNewRecordOpen(true)
              return
            }
            setNewGoalOpen(true)
          }}
        />
      ) : null}

      <GoalFormDialog
        open={newGoalOpen}
        title="Nova Meta"
        description="Cadastre uma nova meta para acompanhar a evolucao do atleta."
        submitLabel="Salvar"
        onOpenChange={setNewGoalOpen}
        onSubmit={handleCreateGoal}
      />

      <GoalFormDialog
        open={editGoalOpen}
        title="Editar Meta"
        description="Atualize os dados da meta selecionada."
        submitLabel="Salvar alteracoes"
        goal={goalDetails}
        onOpenChange={setEditGoalOpen}
        onSubmit={handleEditGoal}
      />

      <GoalProgressDialog
        open={progressOpen}
        unit={goalDetails?.unit ?? selectedGoalSummary?.unit ?? 'un'}
        onOpenChange={setProgressOpen}
        onSubmit={handleGoalProgress}
      />

      <PersonalRecordFormDialog
        open={newRecordOpen}
        title="Novo Recorde Pessoal"
        description="Registre uma conquista marcante do atleta."
        submitLabel="Salvar recorde"
        onOpenChange={setNewRecordOpen}
        onSubmit={handleCreateRecord}
      />

      <PersonalRecordFormDialog
        open={editRecordOpen}
        title="Editar Recorde Pessoal"
        description="Atualize os dados do recorde selecionado."
        submitLabel="Salvar alteracoes"
        record={selectedRecord}
        onOpenChange={setEditRecordOpen}
        onSubmit={handleEditRecord}
      />

      <GoalProgressHistoryEditDialog
        open={editHistoryEntry !== null}
        entry={editHistoryEntry}
        unit={goalDetails?.unit ?? selectedGoalSummary?.unit ?? 'un'}
        onOpenChange={(open) => {
          if (!open) setEditHistoryEntry(null)
        }}
        onSubmit={handleEditHistoryEntry}
        isSubmitting={updateGoalProgressHistory.isPending}
      />

      <GoalDetailsDialog
        goal={goalDetails}
        open={detailsOpen}
        loading={goalDetailsQuery.isLoading}
        onOpenChange={(open) => {
          setDetailsOpen(open)
          if (!open) {
            setProgressOpen(false)
            setEditHistoryEntry(null)
          }
        }}
        onEdit={() => setEditGoalOpen(true)}
        onDelete={() => setDeleteGoalOpen(true)}
        onUpdateProgress={() => setProgressOpen(true)}
        onMarkAsCompleted={handleCompleteGoal}
        onEditHistoryEntry={(entry) => setEditHistoryEntry(entry)}
      />

      <ConfirmDialog
        open={deleteGoalOpen}
        title="Excluir Meta"
        message={`Tem certeza que deseja excluir a meta "${goalDetails?.title ?? ''}"? Esta acao nao pode ser desfeita.`}
        confirmText="Excluir"
        destructive
        loading={deleteGoal.isPending}
        onConfirm={handleDeleteGoal}
        onOpenChange={setDeleteGoalOpen}
      />

      <ConfirmDialog
        open={deleteRecordOpen}
        title="Excluir Recorde"
        message={`Tem certeza que deseja excluir o recorde "${selectedRecord?.title ?? ''}"? Esta acao nao pode ser desfeita.`}
        confirmText="Excluir"
        destructive
        loading={deletePersonalRecord.isPending}
        onConfirm={handleDeleteRecord}
        onOpenChange={setDeleteRecordOpen}
      />
    </div>
  )
}
