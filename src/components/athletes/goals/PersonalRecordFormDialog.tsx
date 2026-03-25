import { GoalValueField } from '@/components/athletes/goals/GoalValueField'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  GOAL_UNIT_OPTIONS,
  personalRecordFormSchema,
  type PersonalRecordFormValues,
} from '@/schemas/athleteGoalsSchema'
import type { PersonalRecordSummary } from '@/types/api'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'

interface PersonalRecordFormDialogProps {
  open: boolean
  title: string
  description: string
  submitLabel: string
  record?: PersonalRecordSummary | null
  onOpenChange: (open: boolean) => void
  onSubmit: (values: PersonalRecordFormValues) => Promise<void>
}

function createDefaultValues(): PersonalRecordFormValues {
  return {
    title: '',
    value: 0,
    unit: 'kg',
    dateAchieved: new Date().toISOString().split('T')[0],
    notes: '',
  }
}

export function PersonalRecordFormDialog({
  open,
  title,
  description,
  submitLabel,
  record,
  onOpenChange,
  onSubmit,
}: PersonalRecordFormDialogProps) {
  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PersonalRecordFormValues>({
    resolver: zodResolver(personalRecordFormSchema),
    defaultValues: createDefaultValues(),
  })

  const selectedUnit = watch('unit')

  useEffect(() => {
    if (!open) {
      reset(createDefaultValues())
      return
    }

    if (record) {
      reset({
        title: record.title,
        value: record.value,
        unit: record.unit as PersonalRecordFormValues['unit'],
        dateAchieved: record.dateAchieved.split('T')[0],
        notes: record.notes ?? '',
      })
      return
    }

    reset(createDefaultValues())
  }, [open, record, reset])

  async function handleFormSubmit(values: PersonalRecordFormValues) {
    await onSubmit(values)
    reset(createDefaultValues())
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl rounded-3xl border border-border bg-card p-0">
        <DialogTitle className="pr-12">{title}</DialogTitle>
        <DialogDescription className="pb-2 pr-12">{description}</DialogDescription>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5 p-6 pt-2">
          <Controller
            name="title"
            control={control}
            render={({ field }) => (
              <div className="space-y-2">
                <label htmlFor="record-title" className="text-sm font-medium text-foreground">
                  Titulo do recorde
                </label>
                <Input {...field} id="record-title" autoFocus placeholder="Ex: Recorde pessoal" aria-invalid={errors.title ? 'true' : 'false'} />
                {errors.title ? <p className="text-sm text-destructive">{errors.title.message}</p> : null}
              </div>
            )}
          />

          <Controller
            name="unit"
            control={control}
            render={({ field }) => (
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Unidade de medida</label>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="h-11 w-full">
                    <SelectValue placeholder="Selecione a unidade" />
                  </SelectTrigger>
                  <SelectContent>
                    {GOAL_UNIT_OPTIONS.map((unit) => (
                      <SelectItem key={unit} value={unit}>
                        {unit}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.unit ? <p className="text-sm text-destructive">{errors.unit.message}</p> : null}
              </div>
            )}
          />

          <GoalValueField
            name="value"
            label="Valor do recorde"
            control={control}
            unit={selectedUnit}
            error={errors.value?.message}
          />

          <Controller
            name="dateAchieved"
            control={control}
            render={({ field }) => (
              <div className="space-y-2">
                <label htmlFor="record-date" className="text-sm font-medium text-foreground">
                  Data de conquista
                </label>
                <Input {...field} id="record-date" type="date" aria-invalid={errors.dateAchieved ? 'true' : 'false'} />
                {errors.dateAchieved ? (
                  <p className="text-sm text-destructive">{errors.dateAchieved.message}</p>
                ) : null}
              </div>
            )}
          />

          <Controller
            name="notes"
            control={control}
            render={({ field }) => (
              <div className="space-y-2">
                <label htmlFor="record-notes" className="text-sm font-medium text-foreground">
                  Notas
                </label>
                <textarea
                  {...field}
                  id="record-notes"
                  rows={4}
                  placeholder="Adicione detalhes sobre este recorde"
                  className="flex min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
                />
                {errors.notes ? <p className="text-sm text-destructive">{errors.notes.message}</p> : null}
              </div>
            )}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {submitLabel}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
