/* eslint-disable @typescript-eslint/no-explicit-any */
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Avatar } from '@/components/ui/avatar'
import { useTraining, useUpdateTraining } from '@/hooks/useTrainings'
import { Timer, ArrowLeft, Loader2, CheckCircle2, Folder } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toAssetUrl from '@/utils/toAssetUrl'

function toDateTimeLocalValue(value?: string | null) {
  if (!value) return ''

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const timezoneOffset = date.getTimezoneOffset() * 60 * 1000
  return new Date(date.getTime() - timezoneOffset).toISOString().slice(0, 16)
}

function parseDateTimeLocalValue(value: string) {
  if (!value) return null

  const parsedDate = new Date(value)
  if (Number.isNaN(parsedDate.getTime())) {
    return null
  }

  return parsedDate
}

function formatDurationLabel(durationSeconds: number) {
  const safeSeconds = Math.max(0, Math.floor(durationSeconds))
  const hours = Math.floor(safeSeconds / 3600)
  const minutes = Math.floor((safeSeconds % 3600) / 60)
  const seconds = safeSeconds % 60

  if (hours > 0) {
    return `${hours}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`
  }

  return `${minutes}m ${String(seconds).padStart(2, '0')}s`
}

export default function TrainingEdit() {
  const navigate = useNavigate()
  const params = useParams()
  const id = Number(params.id)

  const { data: training, isLoading } = useTraining(id)
  const updateTraining = useUpdateTraining()

  const [currentTab, setCurrentTab] = useState('general')
  const [selectedAthleteId, setSelectedAthleteId] = useState<number | null>(null)

  const [generalValues, setGeneralValues] = useState<Record<string, any>>({})
  const [athleteValues, setAthleteValues] = useState<Record<number, Record<string, any>>>({})
  const [startDateTime, setStartDateTime] = useState('')
  const [endDateTime, setEndDateTime] = useState('')
  const [dateTimeError, setDateTimeError] = useState('')

  const [isInitialized, setIsInitialized] = useState(false)

  useEffect(() => {
    if (training && !isInitialized) {
      if (training.data?.values) {
        setGeneralValues(training.data.values)
      }
      if (training.data?.athleteValues) {
        setAthleteValues(training.data.athleteValues as Record<number, Record<string, any>>)
      }
      if (training.participants && training.participants.length > 0) {
        setSelectedAthleteId(training.participants[0].id)
      }

      const persistedStartTime =
        ((training.data as any)?.startTime as string | undefined) ?? training.date
      const persistedEndTime = (training.data as any)?.endTime as string | undefined

      setStartDateTime(toDateTimeLocalValue(persistedStartTime))
      setEndDateTime(toDateTimeLocalValue(persistedEndTime))
      setIsInitialized(true)
    }
  }, [training, isInitialized])

  function handleStartDateTimeChange(value: string) {
    setStartDateTime(value)
    if (dateTimeError) {
      setDateTimeError('')
    }
  }

  function handleEndDateTimeChange(value: string) {
    setEndDateTime(value)
    if (dateTimeError) {
      setDateTimeError('')
    }
  }

  if (isLoading || !training) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={30} />
      </div>
    )
  }

  const snapshotFields = ((training.data as any)?.snapshot?.fields as any[]) || []
  const generalFields = snapshotFields
    .filter((f: any) => f.formType === 'general' && f.parentId === null)
    .sort((a: any, b: any) => a.sortOrder - b.sortOrder)

  const athleteFormFields = snapshotFields
    .filter((f: any) => f.formType === 'athlete' && f.parentId === null)
    .sort((a: any, b: any) => a.sortOrder - b.sortOrder)

  const handleGeneralChange = (key: string, value: any) => {
    console.log(`[handleGeneralChange] key: ${key}, value:`, value)
    setGeneralValues((prev) => ({ ...prev, [key]: value }))
  }

  const handleAthleteChange = (athleteId: number, key: string, value: any) => {
    console.log(`[handleAthleteChange] athleteId: ${athleteId}, key: ${key}, value:`, value)
    setAthleteValues((prev) => ({
      ...prev,
      [athleteId]: {
        ...(prev[athleteId] || {}),
        [key]: value,
      },
    }))
  }

  const renderField = (field: any, value: any, onChange: (val: any) => void) => {
    switch (field.fieldType) {
      case 'text':
        return (
          <div key={field.id} className="mb-4">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">
              {field.label} {field.isRequired && '*'}
            </label>
            <Input
              value={value || ''}
              onChange={(e) => onChange(e.target.value)}
              placeholder={field.label}
              required={field.isRequired}
            />
          </div>
        )
      case 'number':
        return (
          <div key={field.id} className="mb-4">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">
              {field.label} {field.isRequired && '*'}
            </label>
            <div className="relative">
              <Input
                type="number"
                value={value || ''}
                onChange={(e) => onChange(Number(e.target.value))}
                placeholder={field.label}
                required={field.isRequired}
                min={field.config?.min}
                max={field.config?.max}
              />
              {field.unit && (
                <span className="absolute right-3 top-2.5 text-sm text-gray-500">{field.unit}</span>
              )}
            </div>
          </div>
        )
      case 'boolean':
        return (
          <div key={field.id} className="mb-4 flex items-center space-x-2">
            <Checkbox
              id={field.id}
              checked={value || false}
              onCheckedChange={(checked) => onChange(checked)}
            />
            <label
              htmlFor={field.id}
              className="text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer"
            >
              {field.label}
            </label>
          </div>
        )
      case 'choice':
        return (
          <div key={field.id} className="mb-4">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
              {field.label} {field.isRequired && '*'}
            </label>
            <RadioGroup
              value={value != null ? String(value) : ''}
              onValueChange={(val) => {
                console.log(
                  `[RadioGroup onValueChange] field.id: ${field.id}, selected value: ${val}`
                )
                onChange(val)
              }}
            >
              {field.config?.options?.map((option: any) => (
                <div key={option.id} className="flex items-center space-x-2 mb-2">
                  <RadioGroupItem value={String(option.id)} id={`${field.id}-${option.id}`} />
                  <label
                    htmlFor={`${field.id}-${option.id}`}
                    className="text-sm text-gray-700 dark:text-gray-300 cursor-pointer"
                  >
                    {option.label}
                  </label>
                </div>
              ))}
            </RadioGroup>
          </div>
        )
      case 'multiple-choice':
        const checkedList = Array.isArray(value) ? value : []
        console.log(`[multiple-choice] field.id: ${field.id}, checkedList:`, checkedList)
        return (
          <div key={field.id} className="mb-4">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
              {field.label} {field.isRequired && '*'}
            </label>
            <div className="space-y-2">
              {field.config?.options?.map((option: any) => {
                const isChecked = checkedList.some((id: any) => String(id) === String(option.id))
                return (
                  <div key={option.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`${field.id}-${option.id}`}
                      checked={isChecked}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          onChange([...checkedList, option.id])
                        } else {
                          onChange(
                            checkedList.filter((id: any) => String(id) !== String(option.id))
                          )
                        }
                      }}
                    />
                    <label
                      htmlFor={`${field.id}-${option.id}`}
                      className="text-sm text-gray-700 dark:text-gray-300 cursor-pointer"
                    >
                      {option.label}
                    </label>
                  </div>
                )
              })}
            </div>
          </div>
        )
      case 'expandable-boolean':
        const childFields = snapshotFields
          .filter((f: any) => f.parentId === field.id)
          .sort((a: any, b: any) => a.sortOrder - b.sortOrder)
        return (
          <Card
            key={field.id}
            className="mb-4 border border-gray-300 bg-gray-200 shadow-sm dark:border-gray-700 dark:bg-gray-800"
          >
            <CardContent className="pt-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id={field.id}
                  checked={value || false}
                  onCheckedChange={(checked) => onChange(checked)}
                />
                <label
                  htmlFor={field.id}
                  className="text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer"
                >
                  {field.label}
                </label>
              </div>
              {value && childFields.length > 0 && (
                <div className="ml-6 mt-4 pl-4 border-l-2 border-blue-500">
                  {childFields.map((child: any) =>
                    renderField(child, value?.[child.key], () => {
                      // Need advanced handling for nested values, but keeping it flat in key as per Nextjs code
                      // Wait, in Next.js they also use the flat key from the controller.
                    })
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )
      case 'group':
        const groupChildren = snapshotFields
          .filter((f: any) => f.parentId === field.id)
          .sort((a: any, b: any) => a.sortOrder - b.sortOrder)
        return (
          <Card key={field.id} className="mb-4 border-gray-200 dark:border-gray-800">
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 mb-4">
                <Folder className="text-blue-500" size={20} />
                <h3 className="font-semibold text-gray-900 dark:text-white">{field.label}</h3>
              </div>
              <div className="pl-2">
                {groupChildren.length > 0 ? (
                  groupChildren.map((child: any) =>
                    renderField(child, value?.[child.key], () => {
                      // Since flat keys are used:
                    })
                  )
                ) : (
                  <p className="text-xs text-gray-500">Nenhum campo neste grupo</p>
                )}
              </div>
            </CardContent>
          </Card>
        )
      default:
        return null
    }
  }

  // Wrapper for group children flat keys
  const renderFieldWithState = (
    field: any,
    isAthlete: boolean = false,
    currentAthleteId?: number
  ) => {
    const value =
      isAthlete && currentAthleteId
        ? athleteValues[currentAthleteId]?.[field.key]
        : generalValues[field.key]
    const onChange = (val: any) => {
      console.log(
        `[renderFieldWithState onChange] field.key: ${field.key}, isAthlete: ${isAthlete}, currentAthleteId: ${currentAthleteId}, newVal:`,
        val
      )
      if (isAthlete && currentAthleteId) {
        handleAthleteChange(currentAthleteId, field.key, val)
      } else {
        handleGeneralChange(field.key, val)
      }
    }

    if (field.fieldType === 'group' || field.fieldType === 'expandable-boolean') {
      const children = snapshotFields
        .filter((f: any) => f.parentId === field.id)
        .sort((a: any, b: any) => a.sortOrder - b.sortOrder)

      return (
        <Card
          key={field.id}
          className="mb-4 border border-gray-300 bg-gray-200 shadow-sm dark:border-gray-700 dark:bg-gray-800"
        >
          <CardContent className="pt-4">
            {field.fieldType === 'group' ? (
              <div className="flex items-center gap-2 mb-4">
                <Folder className="text-blue-500" size={20} />
                <h3 className="font-semibold text-gray-900 dark:text-white">{field.label}</h3>
              </div>
            ) : (
              <div className="flex items-center space-x-2 mb-4">
                <Checkbox
                  id={field.id}
                  checked={value || false}
                  onCheckedChange={(checked) => onChange(checked)}
                />
                <label
                  htmlFor={field.id}
                  className="text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer"
                >
                  {field.label}
                </label>
              </div>
            )}

            {(field.fieldType === 'group' ||
              (field.fieldType === 'expandable-boolean' && value)) && (
              <div
                className={
                  field.fieldType === 'expandable-boolean'
                    ? 'ml-6 pl-4 border-l-2 border-blue-500'
                    : 'pl-2'
                }
              >
                {children.map((child: any) =>
                  renderFieldWithState(child, isAthlete, currentAthleteId)
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )
    }

    return renderField(field, value, onChange)
  }

  const parsedStartDateTime = parseDateTimeLocalValue(startDateTime)
  const parsedEndDateTime = parseDateTimeLocalValue(endDateTime)
  const calculatedDurationSeconds =
    parsedStartDateTime && parsedEndDateTime
      ? Math.floor((parsedEndDateTime.getTime() - parsedStartDateTime.getTime()) / 1000)
      : null

  const hasInvalidDurationRange =
    calculatedDurationSeconds !== null && calculatedDurationSeconds < 0

  async function handleFinishTraining() {
    if (!training) return

    if (!parsedStartDateTime || !parsedEndDateTime) {
      setDateTimeError('Preencha inicio e fim do treino para calcular a duracao')
      return
    }

    if (hasInvalidDurationRange) {
      setDateTimeError('O horario de fim deve ser depois do inicio')
      return
    }

    try {
      await updateTraining.mutateAsync({
        id: training.id,
        data: {
          status: 'completed',
          data: {
            ...training.data,
            values: generalValues,
            athleteValues: athleteValues,
            startTime: parsedStartDateTime.toISOString(),
            endTime: parsedEndDateTime.toISOString(),
            duration: calculatedDurationSeconds,
          },
        } as any,
      })
      navigate(`/dashboard/trainings/${training.id}`, { replace: true })
    } catch (error) {
      console.error('Erro ao finalizar treino:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pb-24 dark:bg-gray-900">
      <header className="sticky top-0 z-10 flex items-center border-b border-gray-300 bg-gray-200 px-4 py-3 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="flex w-full items-start gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="shrink-0 -ml-2"
          >
            <ArrowLeft size={20} />
          </Button>
          <div className="min-w-0 flex-1">
            <h1 className="h-[40px] flex items-center overflow-hidden text-base font-semibold text-gray-900 dark:text-white">
              {training.participants.length === 1
                ? training.participants[0].name
                : `${training.participants.length} atletas`}
            </h1>

            {dateTimeError && <p className="mt-1 text-xs text-red-500">{dateTimeError}</p>}
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 overflow-y-auto">
        <div className="mt-2 mb-2 w-full rounded-md border border-gray-300 bg-gray-200 p-2 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-gray-500">
            <Timer size={14} />
            Horario do treino
          </div>
          <div className="grid grid-cols-1 gap-2">
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-gray-600 dark:text-gray-300">
                Inicio
              </label>
              <Input
                type="datetime-local"
                value={startDateTime}
                onChange={(event) => handleStartDateTimeChange(event.target.value)}
                aria-label="Data e hora de inicio do treino"
                className="h-8 bg-transparent px-2 py-1 text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-gray-600 dark:text-gray-300">
                Fim
              </label>
              <Input
                type="datetime-local"
                value={endDateTime}
                onChange={(event) => handleEndDateTimeChange(event.target.value)}
                aria-label="Data e hora de fim do treino"
                className="h-8 bg-transparent px-2 py-1 text-xs"
              />
            </div>
          </div>
          {calculatedDurationSeconds !== null && !hasInvalidDurationRange && (
            <p className="mt-2 text-xs font-medium text-blue-600 dark:text-blue-400">
              Duracao calculada: {formatDurationLabel(calculatedDurationSeconds)}
            </p>
          )}
        </div>
        <Card className="mb-4 border border-gray-300 border-l-4 border-l-blue-500 bg-gray-200 shadow-sm dark:border-gray-700 dark:border-l-blue-500 dark:bg-gray-800">
          <CardContent className="p-4">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-1">
              Modelo Ativo
            </p>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              {(training.data as any)?.snapshot?.modelName}
            </h2>
            <div className="mt-2 inline-flex items-center rounded border border-gray-300 bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700 dark:border-gray-600 dark:bg-gray-900/50 dark:text-gray-300">
              {(training.data as any)?.snapshot?.sportName}
            </div>
          </CardContent>
        </Card>

        <Card className="border border-gray-300 bg-gray-200 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <Tabs value={currentTab} onValueChange={setCurrentTab} className="w-full">
            <TabsList className="grid h-auto w-full grid-cols-2 rounded-none border-b border-gray-300 bg-transparent p-0 dark:border-gray-600">
              <TabsTrigger
                value="general"
                className="rounded-none py-3 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 data-[state=inactive]:text-gray-500 bg-transparent text-sm font-medium"
              >
                Geral
              </TabsTrigger>
              <TabsTrigger
                value="athlete"
                className="rounded-none py-3 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 data-[state=inactive]:text-gray-500 bg-transparent text-sm font-medium"
              >
                Atletas
              </TabsTrigger>
            </TabsList>

            <CardContent className="p-4 pt-6">
              <TabsContent
                value="general"
                forceMount
                className={currentTab === 'general' ? 'mt-0 outline-none block' : 'hidden'}
              >
                {generalFields.length > 0 ? (
                  generalFields.map((field: any) => renderFieldWithState(field, false))
                ) : (
                  <p className="text-sm text-gray-500 text-center py-8">Nenhum campo nesta seção</p>
                )}
              </TabsContent>

              <TabsContent
                value="athlete"
                forceMount
                className={currentTab === 'athlete' ? 'mt-0 outline-none block' : 'hidden'}
              >
                {training.participants.length > 1 && (
                  <div className="mb-6">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                      Selecione o atleta para preencher:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {training.participants.map((participant: any) => (
                        <button
                          key={participant.id}
                          onClick={() => setSelectedAthleteId(participant.id)}
                          className={`flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-sm transition-colors ${
                            selectedAthleteId === participant.id
                              ? 'border-blue-200 bg-blue-50 font-medium text-blue-700 dark:border-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                              : 'border border-gray-300 bg-gray-100 text-gray-800 hover:bg-gray-300 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-700'
                          }`}
                        >
                          <Avatar
                            className="h-6 w-6"
                            src={toAssetUrl(participant.photo)}
                            alt={participant.name}
                          />
                          {participant.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {training.participants.map((participant: any) => (
                  <div
                    key={participant.id}
                    className={selectedAthleteId === participant.id ? 'block' : 'hidden'}
                  >
                    {athleteFormFields.length > 0 ? (
                      athleteFormFields.map((field: any) =>
                        renderFieldWithState(field, true, participant.id)
                      )
                    ) : (
                      <p className="text-sm text-gray-500 text-center py-8">
                        Nenhum campo para atleta
                      </p>
                    )}
                  </div>
                ))}
              </TabsContent>
            </CardContent>
          </Tabs>
        </Card>
      </main>

      <div className="fixed bottom-0 left-0 right-0 border-t border-gray-300 bg-gray-200 p-4 pb-safe dark:border-gray-700 dark:bg-gray-800">
        <Button
          className="w-full gap-2 text-base h-12"
          size="lg"
          onClick={handleFinishTraining}
          disabled={updateTraining.isPending}
        >
          {updateTraining.isPending ? (
            <Loader2 className="animate-spin" size={20} />
          ) : (
            <CheckCircle2 size={20} />
          )}
          Editar Treino
        </Button>
      </div>
    </div>
  )
}
