import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { FloatingActionButton } from '@/components/ui/floating-action-button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { sportsApi } from '@/lib/api/sports'
import { trainingModelsApi } from '@/lib/api/training-models'
import type {
  Sport,
  TrainingModel,
  TrainingModelField,
  TrainingModelFieldType,
  TrainingModelFormType,
  TrainingModelSummary,
} from '@/types/api'
import { DragDropProvider } from '@dnd-kit/react'
import { isSortable, useSortable } from '@dnd-kit/react/sortable'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  CircleDot,
  Folder,
  GripVertical,
  Hash,
  Loader2,
  Pencil,
  Search,
  Settings2,
  SquareCheckBig,
  TextCursorInput,
  Trash2,
} from 'lucide-react'
import type { ComponentProps } from 'react'
import { useEffect, useMemo, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { TrainingModelFieldDialog } from './TrainingModelFieldDialog'
import { TrainingModelGroupCard } from './TrainingModelGroupCard'
import {
  getTrainingModelFieldTypeLabel,
  isGroupLikeField,
} from './training-models.helpers'

const modelSchema = z.object({
  name: z.string().trim().min(1, 'Nome do modelo e obrigatorio.'),
  description: z.string().optional(),
  sportId: z.number().min(1, 'Selecione um esporte.'),
})

type ModelFormData = z.infer<typeof modelSchema>

function renderFieldIcon(fieldType: TrainingModelFieldType) {
  switch (fieldType) {
    case 'number':
      return <Hash className="h-5 w-5" />
    case 'boolean':
    case 'expandable-boolean':
      return <SquareCheckBig className="h-5 w-5" />
    case 'choice':
    case 'multiple-choice':
      return <CircleDot className="h-5 w-5" />
    case 'group':
      return <Folder className="h-5 w-5" />
    case 'text':
    default:
      return <TextCursorInput className="h-5 w-5" />
  }
}

function getFieldCount(model: TrainingModelSummary) {
  return model._count?.fields ?? model.fields?.length ?? 0
}

function SortableFieldItem({
  field,
  index,
  onEdit,
  onDelete,
}: {
  field: TrainingModelField
  index: number
  onEdit: (field: TrainingModelField) => void
  onDelete: (fieldId: string) => void
}) {
  const { ref, handleRef, isDragging } = useSortable({
    id: field.id,
    index,
  })

  return (
    <article
      ref={(node) => ref(node)}
      style={{ opacity: isDragging ? 0.7 : 1 }}
      className="rounded-3xl border border-border bg-card shadow-sm"
    >
      <div className="flex items-start gap-3 px-4 py-4">
        <button
          type="button"
          ref={(node) => handleRef(node)}
          className="mt-0.5 inline-flex h-9 w-9 shrink-0 cursor-grab items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground active:cursor-grabbing"
          aria-label={`Reordenar campo ${field.label}`}
        >
          <GripVertical className="h-5 w-5" />
        </button>

        <div className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          {renderFieldIcon(field.fieldType)}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-semibold text-foreground">{field.label}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge variant="outline">{getTrainingModelFieldTypeLabel(field.fieldType)}</Badge>
            {field.unit && <Badge variant="outline">{field.unit}</Badge>}
            {field.isRequired && <Badge variant="outline">Obrigatorio</Badge>}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(field)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-accent"
            aria-label={`Editar campo ${field.label}`}
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(field.id)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-destructive/40 bg-destructive/10 text-destructive transition-colors hover:bg-destructive/15"
            aria-label={`Excluir campo ${field.label}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  )
}

function TrainingModelsListView() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [searchQuery, setSearchQuery] = useState('')
  const [modelToDelete, setModelToDelete] = useState<TrainingModelSummary | null>(null)

  const {
    data: models = [],
    isLoading,
    error,
  } = useQuery<TrainingModelSummary[], Error>({
    queryKey: ['training-models'],
    queryFn: () => trainingModelsApi.getAll(),
  })

  const deleteModel = useMutation({
    mutationFn: (id: number) => trainingModelsApi.delete(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['training-models'] })
      toast.success('Modelo excluido com sucesso!')
      setModelToDelete(null)
    },
    onError: (mutationError) => {
      const message =
        mutationError instanceof Error
          ? mutationError.message
          : 'Nao foi possivel excluir o modelo.'
      toast.error(message)
    },
  })

  const filteredModels = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return models

    return models.filter((model) =>
      [model.name, model.sport.name, model.description ?? '']
        .join(' ')
        .toLowerCase()
        .includes(query)
    )
  }, [models, searchQuery])

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="sticky top-0 z-10 border-b border-border/80 bg-primary px-4 py-4 text-primary-foreground shadow-sm dark:bg-gray-800 dark:text-gray-100">
        <div className="mx-auto flex max-w-5xl items-center gap-3">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={() => navigate('/dashboard/settings')}
            className="shrink-0 border border-primary-foreground/30 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20 dark:border-white/20 dark:bg-white/10 dark:text-gray-100 dark:hover:bg-white/20"
            aria-label="Voltar para configuracoes"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={2.25} />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Modelos de treino</h1>
            <p className="text-sm text-primary-foreground/80">Gerencie a estrutura dos formularios.</p>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-4 max-w-5xl space-y-4 p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Buscar por nome, esporte ou descricao..."
            className="h-12 rounded-2xl bg-card pl-11"
          />
        </div>

        {isLoading && (
          <div className="flex justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            Nao foi possivel carregar os modelos: {error.message}
          </div>
        )}

        {!isLoading && !error && filteredModels.length === 0 && (
          <Card className="rounded-3xl border-dashed">
            <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Settings2 className="h-7 w-7" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-semibold text-foreground">
                  {searchQuery
                    ? 'Nenhum modelo encontrado'
                    : 'Nenhum modelo de treino cadastrado'}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {searchQuery
                    ? 'Tente buscar com outros termos.'
                    : 'Crie o primeiro modelo para organizar os formularios dos treinos.'}
                </p>
              </div>
              {!searchQuery && (
                <Button
                  type="button"
                  onClick={() => navigate('/dashboard/settings/models/new')}
                  className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  Criar primeiro modelo
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {!isLoading &&
          !error &&
          filteredModels.map((model) => (
            <article
              key={model.id}
              className="rounded-3xl border border-border bg-card px-4 py-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-3">
                  <div className="space-y-1">
                    <h2 className="text-2xl font-bold text-foreground">{model.name}</h2>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline">{model.sport.name}</Badge>
                      <Badge variant="outline">
                        {getFieldCount(model)} {getFieldCount(model) === 1 ? 'campo' : 'campos'}
                      </Badge>
                    </div>
                  </div>

                  {model.description && (
                    <p className="max-w-2xl text-sm text-muted-foreground">{model.description}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/dashboard/settings/models/${model.id}`)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-accent"
                    aria-label={`Editar modelo ${model.name}`}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setModelToDelete(model)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-destructive/40 bg-destructive/10 text-destructive transition-colors hover:bg-destructive/15"
                    aria-label={`Excluir modelo ${model.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
      </div>

      <FloatingActionButton
        label="Novo modelo"
        ariaLabel="Criar novo modelo"
        onClick={() => navigate('/dashboard/settings/models/new')}
      />

      <Dialog open={Boolean(modelToDelete)} onOpenChange={(open) => !open && setModelToDelete(null)}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-xl rounded-3xl border border-border bg-card p-0">
          <div className="space-y-4 px-6 pb-6 pt-8">
            <div className="space-y-2">
              <DialogTitle className="p-0 text-2xl font-bold text-foreground">
                Excluir modelo
              </DialogTitle>
              <DialogDescription className="px-0 pt-0 text-sm text-muted-foreground">
                {`Tem certeza que deseja excluir o modelo "${modelToDelete?.name ?? ''}"? Os treinos ja criados continuam com os dados salvos, mas o modelo deixa de aparecer para novos treinos.`}
              </DialogDescription>
            </div>

            <div className="flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setModelToDelete(null)}
                disabled={deleteModel.isPending}
                className="rounded-full"
              >
                Cancelar
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  if (modelToDelete) deleteModel.mutate(modelToDelete.id)
                }}
                disabled={deleteModel.isPending}
                className="rounded-full"
              >
                {deleteModel.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Excluir
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function TrainingModelFormView({ modelId }: { modelId: number | null }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [currentTab, setCurrentTab] = useState<TrainingModelFormType>('general')
  const [fields, setFields] = useState<TrainingModelField[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedField, setSelectedField] = useState<TrainingModelField | null>(null)
  const [parentIdForNewField, setParentIdForNewField] = useState<string | null>(null)
  const [siblingCount, setSiblingCount] = useState(0)
  const [fieldToDelete, setFieldToDelete] = useState<TrainingModelField | null>(null)

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ModelFormData>({
    resolver: zodResolver(modelSchema),
    defaultValues: {
      name: '',
      description: '',
      sportId: 0,
    },
  })

  const { data: sports = [] } = useQuery<Sport[]>({
    queryKey: ['sports'],
    queryFn: async () => {
      const response = await sportsApi.getAll()
      return response.data
    },
  })

  const modelQuery = useQuery<TrainingModel, Error>({
    queryKey: ['training-model', modelId],
    queryFn: () => trainingModelsApi.getById(modelId as number),
    enabled: modelId !== null,
  })

  useEffect(() => {
    if (modelId === null) {
      reset({
        name: '',
        description: '',
        sportId: 0,
      })
      queueMicrotask(() => setFields([]))
      return
    }

    if (!modelQuery.data) return

    reset({
      name: modelQuery.data.name,
      description: modelQuery.data.description ?? '',
      sportId: modelQuery.data.sportId,
    })
    queueMicrotask(() => setFields(modelQuery.data.fields))
  }, [modelId, modelQuery.data, reset])

  const saveModel = useMutation({
    mutationFn: (data: ModelFormData) =>
      modelId === null
        ? trainingModelsApi.create(data)
        : trainingModelsApi.update(modelId, data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['training-models'] })
      if (modelId !== null) {
        await queryClient.invalidateQueries({ queryKey: ['training-model', modelId] })
      }

      toast.success(modelId === null ? 'Modelo criado com sucesso!' : 'Modelo atualizado com sucesso!')
      navigate('/dashboard/settings/models')
    },
    onError: (mutationError) => {
      const message =
        mutationError instanceof Error ? mutationError.message : 'Nao foi possivel salvar o modelo.'
      toast.error(message)
    },
  })

  const deleteField = useMutation({
    mutationFn: (field: TrainingModelField) =>
      trainingModelsApi.deleteField(modelId as number, Number(field.id)),
    onSuccess: async () => {
      setFieldToDelete(null)
      await refreshModel()
      toast.success('Campo excluido com sucesso!')
    },
    onError: (mutationError) => {
      const message =
        mutationError instanceof Error ? mutationError.message : 'Nao foi possivel excluir o campo.'
      toast.error(message)
    },
  })

  const currentRootFields = useMemo(
    () =>
      fields
        .filter((field) => field.formType === currentTab && field.parentId === null)
        .sort((left, right) => left.sortOrder - right.sortOrder),
    [currentTab, fields]
  )

  async function refreshModel() {
    if (modelId === null) return

    await Promise.all([
      modelQuery.refetch(),
      queryClient.invalidateQueries({ queryKey: ['training-models'] }),
    ])
  }

  async function handleDragEnd(
    event: Parameters<NonNullable<ComponentProps<typeof DragDropProvider>['onDragEnd']>>[0]
  ) {
    if (modelId === null) return

    if (event.canceled) return

    const { source } = event.operation
    if (!isSortable(source)) return

    const { initialIndex, index } = source
    if (initialIndex === index) return

    const reorderedFields = [...currentRootFields]
    const [movedField] = reorderedFields.splice(initialIndex, 1)
    if (!movedField) return
    reorderedFields.splice(index, 0, movedField)

    const normalizedFields = reorderedFields.map((field, currentIndex) => ({
      ...field,
      sortOrder: currentIndex,
    }))

    const otherFields = fields.filter(
      (field) => field.formType !== currentTab || field.parentId !== null
    )
    setFields([...otherFields, ...normalizedFields])

    try {
      await trainingModelsApi.reorderFields(
        modelId,
        normalizedFields.map((field) => ({
          id: Number(field.id),
          sortOrder: field.sortOrder,
        }))
      )
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Nao foi possivel reordenar os campos.'
      toast.error(message)
      await refreshModel()
    }
  }

  function openCreateFieldDialog() {
    setSelectedField(null)
    setParentIdForNewField(null)
    setSiblingCount(currentRootFields.length)
    setDialogOpen(true)
  }

  function openCreateChildFieldDialog(parentId: string) {
    const siblings = fields.filter(
      (field) => field.parentId === parentId && field.formType === currentTab
    )

    setSelectedField(null)
    setParentIdForNewField(parentId)
    setSiblingCount(siblings.length)
    setDialogOpen(true)
  }

  function openEditFieldDialog(field: TrainingModelField) {
    setSelectedField(field)
    setParentIdForNewField(null)
    setSiblingCount(0)
    setDialogOpen(true)
  }

  function handleChildrenReordered(children: TrainingModelField[]) {
    const otherFields = fields.filter((field) => !children.some((child) => child.id === field.id))
    setFields([...otherFields, ...children])
  }

  if (modelId !== null && modelQuery.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (modelId !== null && modelQuery.error) {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="mx-auto max-w-3xl space-y-4">
          <Button type="button" variant="outline" onClick={() => navigate('/dashboard/settings/models')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
          <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            Nao foi possivel carregar o modelo: {modelQuery.error.message}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="sticky top-0 z-10 border-b border-border/80 bg-primary px-4 py-4 text-primary-foreground shadow-sm dark:bg-gray-800 dark:text-gray-100">
        <div className="mx-auto flex max-w-5xl items-center gap-3">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={() => navigate('/dashboard/settings/models')}
            className="shrink-0 border border-primary-foreground/30 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20 dark:border-white/20 dark:bg-white/10 dark:text-gray-100 dark:hover:bg-white/20"
            aria-label="Voltar para modelos"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={2.25} />
          </Button>

          <div className="min-w-0 flex-1">
            <h1 className="truncate text-3xl font-bold">
              {modelId === null ? 'Novo modelo' : 'Editar modelo'}
            </h1>
            <p className="text-sm text-primary-foreground/80">
              Configure os campos do formulario geral e do atleta.
            </p>
          </div>

          <Button
            type="button"
            onClick={handleSubmit((values) => saveModel.mutate(values))}
            disabled={saveModel.isPending}
            className="rounded-full bg-primary-foreground text-primary hover:bg-primary-foreground/90"
          >
            {saveModel.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Salvar
          </Button>
        </div>
      </div>

      <div className="mx-auto mt-4 max-w-5xl space-y-4 p-4">
        <Card className="rounded-3xl">
          <CardContent className="space-y-5 p-5">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-foreground">Informacoes basicas</h2>
              <p className="text-sm text-muted-foreground">
                Defina nome, esporte e descricao do modelo.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Nome do modelo</label>
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <Input {...field} placeholder="Ex.: Treino de corrida" className="h-12 rounded-2xl bg-background" />
                )}
              />
              {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Esporte</label>
              <Controller
                name="sportId"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value > 0 ? String(field.value) : undefined}
                    onValueChange={(value) => field.onChange(Number(value))}
                  >
                    <SelectTrigger className="h-12 w-full rounded-2xl bg-background">
                      <SelectValue placeholder="Selecione um esporte" />
                    </SelectTrigger>
                    <SelectContent>
                      {sports.map((sport) => (
                        <SelectItem key={sport.id} value={String(sport.id)}>
                          {sport.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.sportId && <p className="text-sm text-destructive">{errors.sportId.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Descricao</label>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <textarea
                    {...field}
                    rows={4}
                    placeholder="Opcional"
                    className="min-h-28 w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm text-foreground outline-none transition-[color,box-shadow] placeholder:text-muted-foreground focus:border-ring focus:ring-[3px] focus:ring-ring/30"
                  />
                )}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-3xl">
          <CardContent className="space-y-5 p-5">
            <div className="space-y-4">
              <Tabs
                value={currentTab}
                onValueChange={(value) => setCurrentTab(value as TrainingModelFormType)}
              >
                <TabsList className="grid w-full grid-cols-2 rounded-2xl bg-muted p-1">
                  <TabsTrigger value="general" className="rounded-xl">
                    Formulario geral
                  </TabsTrigger>
                  <TabsTrigger value="athlete" className="rounded-xl">
                    Formulario do atleta
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-foreground">Campos</h2>
                  <p className="text-sm text-muted-foreground">
                    Apenas campos raiz aparecem nesta lista. Grupos exibem os filhos abaixo.
                  </p>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  onClick={openCreateFieldDialog}
                  disabled={modelId === null}
                  className="rounded-full"
                >
                  Adicionar campo
                </Button>
              </div>
            </div>

            {modelId === null ? (
              <div className="rounded-2xl border border-dashed border-border px-4 py-5 text-sm text-muted-foreground">
                Salve o modelo primeiro para liberar a configuracao de campos.
              </div>
            ) : currentRootFields.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border px-4 py-5 text-sm text-muted-foreground">
                Nenhum campo adicionado nesta aba.
              </div>
            ) : (
              <DragDropProvider onDragEnd={handleDragEnd}>
                <div className="space-y-3">
                  {currentRootFields.map((field, index) => {
                    if (isGroupLikeField(field.fieldType) && modelId !== null) {
                      const childFields = fields
                        .filter(
                          (child) =>
                            child.parentId === field.id && child.formType === currentTab
                        )
                        .sort((left, right) => left.sortOrder - right.sortOrder)

                      return (
                        <TrainingModelGroupCard
                          key={field.id}
                          modelId={modelId}
                          group={field}
                          index={index}
                          childFields={childFields}
                          onEdit={openEditFieldDialog}
                          onDelete={(fieldId) => {
                            const match = fields.find((candidate) => candidate.id === fieldId)
                            if (match) setFieldToDelete(match)
                          }}
                          onAddChildField={openCreateChildFieldDialog}
                          onReorderChildren={handleChildrenReordered}
                        />
                      )
                    }

                    return (
                      <SortableFieldItem
                        key={field.id}
                        field={field}
                        index={index}
                        onEdit={openEditFieldDialog}
                        onDelete={(fieldId) => {
                          const match = fields.find((candidate) => candidate.id === fieldId)
                          if (match) setFieldToDelete(match)
                        }}
                      />
                    )
                  })}
                </div>
              </DragDropProvider>
            )}
          </CardContent>
        </Card>
      </div>

      {modelId !== null && (
        <TrainingModelFieldDialog
          open={dialogOpen}
          onOpenChange={(open) => {
            setDialogOpen(open)
            if (!open) {
              setSelectedField(null)
              setParentIdForNewField(null)
            }
          }}
          onSaved={refreshModel}
          field={selectedField}
          modelId={modelId}
          formType={currentTab}
          siblingCount={siblingCount}
          parentId={parentIdForNewField}
        />
      )}

      <Dialog open={Boolean(fieldToDelete)} onOpenChange={(open) => !open && setFieldToDelete(null)}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-xl rounded-3xl border border-border bg-card p-0">
          <div className="space-y-4 px-6 pb-6 pt-8">
            <div className="space-y-2">
              <DialogTitle className="p-0 text-2xl font-bold text-foreground">
                Excluir campo
              </DialogTitle>
              <DialogDescription className="px-0 pt-0 text-sm text-muted-foreground">
                {`Tem certeza que deseja excluir "${fieldToDelete?.label ?? ''}"? Esta acao nao pode ser desfeita.`}
              </DialogDescription>
            </div>

            <div className="flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setFieldToDelete(null)}
                disabled={deleteField.isPending}
                className="rounded-full"
              >
                Cancelar
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  if (fieldToDelete) deleteField.mutate(fieldToDelete)
                }}
                disabled={deleteField.isPending}
                className="rounded-full"
              >
                {deleteField.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Excluir
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default function TrainingModelsEditor() {
  const location = useLocation()
  const params = useParams()
  const rawModelId = params.id

  if (rawModelId && Number.isNaN(Number(rawModelId))) {
    return <Navigate to="/dashboard/settings/models" replace />
  }

  const isCreating = location.pathname.endsWith('/new')
  const modelId = rawModelId ? Number(rawModelId) : null

  if (isCreating || modelId !== null) {
    return <TrainingModelFormView modelId={modelId} />
  }

  return <TrainingModelsListView />
}
