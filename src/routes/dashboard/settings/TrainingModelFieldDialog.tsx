import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { trainingModelsApi } from '@/lib/api/training-models'
import type {
  TrainingModelField,
  TrainingModelFieldType,
  TrainingModelFormType,
} from '@/types/api'
import {
  slugifyTrainingModelFieldKey,
  TRAINING_MODEL_FIELD_TYPE_OPTIONS,
  TRAINING_MODEL_UNIT_OPTIONS,
} from './training-models.helpers'

/** Radix Select não permite SelectItem com value=""; usamos sentinela e mapeamos para unit vazia */
const NO_UNIT_SELECT_VALUE = '__no_unit__'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Plus, Trash2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Controller, useFieldArray, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

const fieldTypeValues = TRAINING_MODEL_FIELD_TYPE_OPTIONS.map((option) => option.value) as [
  TrainingModelFieldType,
  ...TrainingModelFieldType[],
]

const fieldSchema = z
  .object({
    label: z.string().trim().min(1, 'Nome do campo e obrigatorio.'),
    fieldType: z.enum(fieldTypeValues),
    unit: z.string().optional(),
    isRequired: z.boolean(),
    min: z.string().optional(),
    max: z.string().optional(),
    options: z.array(
      z.object({
        id: z.string(),
        label: z.string(),
      })
    ),
  })
  .superRefine((value, ctx) => {
    if (
      (value.fieldType === 'choice' || value.fieldType === 'multiple-choice') &&
      value.options.filter((option) => option.label.trim().length > 0).length === 0
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Adicione pelo menos uma opcao.',
        path: ['options'],
      })
    }
  })

type FieldFormData = z.infer<typeof fieldSchema>

interface TrainingModelFieldDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved: () => void
  field: TrainingModelField | null
  modelId: number
  formType: TrainingModelFormType
  siblingCount: number
  parentId?: string | null
}

function getDefaultValues(_formType: TrainingModelFormType): FieldFormData {
  return {
    label: '',
    fieldType: 'text',
    unit: '',
    isRequired: false,
    min: '',
    max: '',
    options: [],
  }
}

export function TrainingModelFieldDialog({
  open,
  onOpenChange,
  onSaved,
  field,
  modelId,
  formType,
  siblingCount,
  parentId = null,
}: TrainingModelFieldDialogProps) {
  const [isSaving, setIsSaving] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<FieldFormData>({
    resolver: zodResolver(fieldSchema),
    defaultValues: getDefaultValues(formType),
  })

  const { fields: optionFields, append, remove } = useFieldArray({
    control,
    name: 'options',
  })

  const selectedFieldType = watch('fieldType')

  useEffect(() => {
    if (!open) return

    if (field) {
      reset({
        label: field.label,
        fieldType: field.fieldType,
        unit: field.unit ?? '',
        isRequired: field.isRequired,
        min:
          typeof field.config?.min === 'number'
            ? String(field.config.min)
            : '',
        max:
          typeof field.config?.max === 'number'
            ? String(field.config.max)
            : '',
        options: Array.isArray(field.config?.options)
          ? field.config.options.map((option) => ({
              id: option.id,
              label: option.label,
            }))
          : [],
      })
    } else {
      reset(getDefaultValues(formType))
    }

    setSubmitError(null)
  }, [field, formType, open, reset])

  function handleAddOption() {
    append({ id: crypto.randomUUID(), label: '' })
  }

  async function onSubmit(values: FieldFormData) {
    setSubmitError(null)
    setIsSaving(true)

    const config: Record<string, unknown> = {}

    if (values.fieldType === 'number') {
      if (values.min?.trim()) config.min = Number(values.min)
      if (values.max?.trim()) config.max = Number(values.max)
    }

    if (values.fieldType === 'choice' || values.fieldType === 'multiple-choice') {
      config.options = values.options
        .map((option) => ({
          id: option.id || crypto.randomUUID(),
          label: option.label.trim(),
        }))
        .filter((option) => option.label.length > 0)
    }

    try {
      if (field) {
        await trainingModelsApi.updateField(modelId, Number(field.id), {
          label: values.label.trim(),
          fieldType: values.fieldType,
          unit: values.fieldType === 'number' && values.unit?.trim() ? values.unit.trim() : undefined,
          isRequired: values.isRequired,
          formType,
          config,
        })

        toast.success('Campo atualizado com sucesso!')
      } else {
        await trainingModelsApi.createField(modelId, {
          key: slugifyTrainingModelFieldKey(values.label) || `campo_${Date.now()}`,
          label: values.label.trim(),
          fieldType: values.fieldType,
          unit: values.fieldType === 'number' && values.unit?.trim() ? values.unit.trim() : undefined,
          sortOrder: siblingCount,
          isRequired: values.isRequired,
          formType,
          parentId: parentId ? Number(parentId) : null,
          config,
        })

        toast.success('Campo criado com sucesso!')
      }

      onSaved()
      onOpenChange(false)
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Nao foi possivel salvar o campo.'
      setSubmitError(message)
      toast.error(message)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="inset-0 max-h-none h-full w-full max-w-none translate-x-0 translate-y-0 rounded-none border-0 bg-background p-0">
        <div className="flex h-full flex-col">
          <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-border bg-background px-4 py-4">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-accent"
              aria-label="Fechar dialogo"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="min-w-0 flex-1">
              <DialogTitle className="p-0 text-2xl font-bold text-foreground">
                {field ? 'Editar campo' : 'Novo campo'}
              </DialogTitle>
              <DialogDescription className="px-0 pt-1 text-sm text-muted-foreground">
                {formType === 'general'
                  ? 'Configuracao do formulario geral do treino.'
                  : 'Configuracao do formulario do atleta.'}
              </DialogDescription>
            </div>

            <Button
              type="button"
              onClick={handleSubmit(onSubmit)}
              disabled={isSaving}
              className="rounded-full bg-primary px-5 text-primary-foreground hover:bg-primary/90"
            >
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Salvar
            </Button>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex-1 space-y-6 overflow-y-auto px-4 py-5 pb-24 md:mx-auto md:w-full md:max-w-3xl"
          >
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Nome do campo</label>
              <Controller
                name="label"
                control={control}
                render={({ field: formField }) => (
                  <Input
                    {...formField}
                    autoFocus
                    placeholder="Ex.: Distancia total"
                    className="h-12 rounded-xl bg-card"
                  />
                )}
              />
              {errors.label && <p className="text-sm text-destructive">{errors.label.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Tipo do campo</label>
              <Controller
                name="fieldType"
                control={control}
                render={({ field: formField }) => (
                  <Select
                    value={formField.value}
                    onValueChange={(value) => formField.onChange(value as TrainingModelFieldType)}
                  >
                    <SelectTrigger className="h-12 w-full rounded-xl bg-card">
                      <SelectValue placeholder="Selecione um tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      {TRAINING_MODEL_FIELD_TYPE_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            {selectedFieldType === 'number' && (
              <>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Unidade de medida</label>
                  <Controller
                    name="unit"
                    control={control}
                    render={({ field: formField }) => (
                      <Select
                        value={formField.value?.trim() ? formField.value : NO_UNIT_SELECT_VALUE}
                        onValueChange={(v) =>
                          formField.onChange(v === NO_UNIT_SELECT_VALUE ? '' : v)
                        }
                      >
                        <SelectTrigger className="h-12 w-full rounded-xl bg-card">
                          <SelectValue placeholder="Nenhuma" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={NO_UNIT_SELECT_VALUE}>Nenhuma</SelectItem>
                          {TRAINING_MODEL_UNIT_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Valor minimo</label>
                    <Controller
                      name="min"
                      control={control}
                      render={({ field: formField }) => (
                        <Input
                          {...formField}
                          type="number"
                          inputMode="decimal"
                          placeholder="Opcional"
                          className="h-12 rounded-xl bg-card"
                        />
                      )}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Valor maximo</label>
                    <Controller
                      name="max"
                      control={control}
                      render={({ field: formField }) => (
                        <Input
                          {...formField}
                          type="number"
                          inputMode="decimal"
                          placeholder="Opcional"
                          className="h-12 rounded-xl bg-card"
                        />
                      )}
                    />
                  </div>
                </div>
              </>
            )}

            <Controller
              name="isRequired"
              control={control}
              render={({ field: formField }) => (
                <label className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-4">
                  <Checkbox
                    checked={formField.value}
                    onCheckedChange={(checked) => formField.onChange(Boolean(checked))}
                  />
                  <div>
                    <p className="text-sm font-medium text-foreground">Campo obrigatorio</p>
                    <p className="text-sm text-muted-foreground">
                      Exige preenchimento antes de concluir o formulario.
                    </p>
                  </div>
                </label>
              )}
            />

            {(selectedFieldType === 'choice' || selectedFieldType === 'multiple-choice') && (
              <section className="space-y-4 rounded-3xl border border-border bg-card p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-foreground">Opcoes</h3>
                    <p className="text-sm text-muted-foreground">
                      Defina as opcoes exibidas para este campo.
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAddOption}
                    className="rounded-full"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Adicionar
                  </Button>
                </div>

                {optionFields.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-border px-4 py-5 text-sm text-muted-foreground">
                    Nenhuma opcao adicionada.
                  </div>
                )}

                <div className="space-y-3">
                  {optionFields.map((option, index) => (
                    <div key={option.id} className="flex items-start gap-3">
                      <Controller
                        name={`options.${index}.label`}
                        control={control}
                        render={({ field: formField }) => (
                          <Input
                            {...formField}
                            placeholder={`Opcao ${index + 1}`}
                            className="h-12 rounded-xl bg-background"
                          />
                        )}
                      />

                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => remove(index)}
                        aria-label={`Remover opcao ${index + 1}`}
                        className="h-12 w-12 rounded-xl border-destructive/40 text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>

                {errors.options?.message && (
                  <p className="text-sm text-destructive">{errors.options.message}</p>
                )}
              </section>
            )}

            {selectedFieldType === 'expandable-boolean' && (
              <div className="rounded-2xl border border-border bg-card px-4 py-4 text-sm text-muted-foreground">
                Os campos dependentes podem ser adicionados depois de salvar este campo.
              </div>
            )}

            {selectedFieldType === 'group' && (
              <div className="rounded-2xl border border-border bg-card px-4 py-4 text-sm text-muted-foreground">
                Depois de criar o grupo, voce podera incluir campos internos pelo card expansivel.
              </div>
            )}

            {submitError && (
              <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {submitError}
              </div>
            )}
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}
