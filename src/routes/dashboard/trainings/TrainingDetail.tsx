/* eslint-disable @typescript-eslint/no-explicit-any */
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useDeleteTraining, useTraining } from '@/hooks/useTrainings'
import toAssetUrl from '@/utils/toAssetUrl'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  ArrowLeft,
  Clock,
  Loader2,
  Play,
  Trash2,
  Calendar,
  Activity,
  Pencil,
} from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'

export default function TrainingDetail() {
  const navigate = useNavigate()
  const params = useParams()
  const id = Number(params.id)
  const { data: training, isLoading } = useTraining(id)
  const deleteTraining = useDeleteTraining()

  async function handleDelete() {
    if (!training) return
    const confirmed = window.confirm('Tem certeza que deseja excluir este treino?')
    if (!confirmed) return

    try {
      await deleteTraining.mutateAsync(training.id)
      navigate('/dashboard/trainings', { replace: true })
    } catch (error) {
      console.error('Erro ao excluir treino:', error)
    }
  }

  if (isLoading || !training) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={32} />
      </div>
    )
  }

  // Extrair o payload de dados dinâmico
  const trainingData = training.data || {}
  const snapshot = trainingData.snapshot || ({ fields: [] } as any)
  const generalValues = (trainingData.values as Record<string, unknown>) || {}
  const athleteValues =
    (trainingData.athleteValues as Record<number, Record<string, unknown>>) || {}

  const generalFields =
    (snapshot as any).fields
      ?.filter((f: any) => f.formType === 'general' && f.parentId === null)
      .sort((a: any, b: any) => a.sortOrder - b.sortOrder) || []

  const athleteFields =
    (snapshot as any).fields
      ?.filter((f: any) => f.formType === 'athlete' && f.parentId === null)
      .sort((a: any, b: any) => a.sortOrder - b.sortOrder) || []

  const participants = training.participants || []

  // Componente auxiliar para renderizar o valor final de um campo
  const renderFieldValue = (field: any, value: any) => {
    if (value === undefined || value === null || value === '') {
      return <span className="text-gray-400 italic">Não preenchido</span>
    }

    switch (field.fieldType) {
      case 'boolean':
      case 'expandable-boolean':
        return value ? 'Sim' : 'Não'
      case 'choice': {
        const option = field.config?.options?.find((o: any) => o.id === value)
        return option ? option.label : value
      }
      case 'multiple-choice': {
        if (!Array.isArray(value) || value.length === 0) return 'Nenhum selecionado'
        return value
          .map((v) => {
            const option = field.config?.options?.find((o: any) => o.id === v)
            return option ? option.label : v
          })
          .join(', ')
      }
      default:
        return (
          <span>
            {value} {field.unit && <span className="text-sm text-gray-500 ml-1">{field.unit}</span>}
          </span>
        )
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 pb-24 dark:bg-gray-900">
      <div className="mb-4 flex items-center justify-between">
        <Button
          size="icon"
          variant="ghost"
          onClick={() => navigate('/dashboard/trainings')}
          className="text-gray-900 dark:text-white"
        >
          <ArrowLeft
            className="h-5 w-5 shrink-0 text-gray-900 dark:text-white"
            strokeWidth={2.25}
            size={18}
          />
        </Button>

        <div className="flex items-center gap-2">
          {training.status === 'active' && (
            <Button
              size="sm"
              variant="outline"
              className="gap-2"
              onClick={() => navigate(`/dashboard/trainings/${training.id}/active`)}
            >
              <Play size={14} />
              Continuar
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            className="gap-2"
            onClick={() => navigate(`/dashboard/trainings/${training.id}/edit`)}
          >
            <Pencil size={14} />
            Editar
          </Button>
          <Button size="sm" variant="destructive" className="gap-2" onClick={handleDelete}>
            <Trash2 size={14} />
            Excluir
          </Button>
        </div>
      </div>

      {/* Header Info */}
      <Card className="mb-6 border border-gray-300 bg-gray-200 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <CardContent className="p-5">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  Treino #{training.id}
                </h1>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    training.status === 'completed'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
                      : training.status === 'active'
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                        : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
                  }`}
                >
                  {training.status === 'completed'
                    ? 'Finalizado'
                    : training.status === 'active'
                      ? 'Em andamento'
                      : 'Rascunho'}
                </span>
              </div>
              <p className="text-sm text-gray-500 mb-4">
                {snapshot.modelName || 'Modelo Desconhecido'}
              </p>

              <div className="grid grid-cols-2 gap-y-3 gap-x-8 text-sm">
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <Calendar size={16} />
                  <span>
                    {format(new Date(training.date), "dd 'de' MMMM, yyyy", { locale: ptBR })}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <Clock size={16} />
                  <span>
                    {trainingData.duration
                      ? `${Math.floor(Number(trainingData.duration) / 3600)}h ${Math.floor((Number(trainingData.duration) % 3600) / 60)}m`
                      : 'Não registrado'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <Activity size={16} />
                  <span>{snapshot.sportName || 'Esporte Desconhecido'}</span>
                </div>
              </div>
            </div>

            {/* Atletas Participantes Rápidos */}
            <div className="mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-t-0 border-gray-300 dark:border-gray-600">
              <p className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wider">
                Participantes ({participants.length})
              </p>
              <div className="flex -space-x-2">
                {participants.slice(0, 5).map((participant: any, i: number) => (
                  <Avatar
                    key={participant.id}
                    src={toAssetUrl(participant.photo)}
                    alt={participant.name}
                    fallback={participant.name.charAt(0).toUpperCase()}
                    className="h-10 w-10 ring-2 ring-white dark:ring-gray-800"
                    style={{ zIndex: 10 - i }}
                  />
                ))}
                {participants.length > 5 && (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-300 text-[10px] font-bold text-gray-700 ring-2 ring-white dark:bg-gray-700 dark:text-gray-300 dark:ring-gray-800">
                    +{participants.length - 5}
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Formulário Geral Respondido */}
      {generalFields.length > 0 && (
        <div className="mb-6 space-y-4">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            Dados Gerais do Treino
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {generalFields.map((field: any) => {
              const val = generalValues[field.key]
              return (
                <Card
                  key={field.id}
                  className="border border-gray-300 bg-gray-200 shadow-sm dark:border-gray-700 dark:bg-gray-800"
                >
                  <CardContent className="p-4">
                    <p className="text-xs font-medium text-gray-500 mb-1">{field.label}</p>
                    <div className="text-sm text-gray-900 dark:text-gray-100 font-medium">
                      {renderFieldValue(field, val)}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {/* Formulário de Atletas Respondido */}
      {participants.length > 0 && athleteFields.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-2">
            Resultados por Atleta
          </h2>
          {participants.map((participant: any, i: number) => {
            const currentValues = athleteValues[participant.id] || {}
            return (
              <Card
                key={participant.id}
                className="mb-4 overflow-hidden border border-gray-300 bg-gray-200 shadow-sm dark:border-gray-700 dark:bg-gray-800"
              >
                <CardHeader className="flex flex-row items-center gap-3 border-b border-gray-300 bg-gray-300/80 p-4 dark:border-gray-600 dark:bg-gray-900/50">
                  {/* <Avatar.Root className="w-10 h-10">
                    <Avatar.Image src={participant.photo} />
                    <Avatar.Fallback>{participant.name.charAt(0)}</Avatar.Fallback>
                  </Avatar.Root> */}
                  <Avatar
                    key={participant.id}
                    src={toAssetUrl(participant.photo)}
                    alt={participant.name}
                    fallback={participant.name.charAt(0).toUpperCase()}
                    className="h-10 w-10 ring-2 ring-white dark:ring-gray-800"
                    style={{ zIndex: 10 - i }}
                  />
                  <div>
                    <CardTitle className="text-sm font-bold">{participant.name}</CardTitle>
                    <p className="text-xs text-gray-500">
                      {Object.keys(currentValues).length} métricas registradas
                    </p>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-gray-300 dark:divide-gray-600">
                    {athleteFields.map((field: any) => (
                      <div key={field.id} className="flex items-center justify-between p-4">
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {field.label}
                        </span>
                        <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {renderFieldValue(field, currentValues[field.key])}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
