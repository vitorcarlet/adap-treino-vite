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
import { GOAL_UNIT_OPTIONS, goalFormSchema, type GoalFormValues } from '@/schemas/athleteGoalsSchema'
import type { GoalDetail } from '@/types/api'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'

interface GoalFormDialogProps {
  open: boolean
  title: string
  description: string
  submitLabel: string
  goal?: GoalDetail | null
  onOpenChange: (open: boolean) => void
  onSubmit: (values: GoalFormValues) => Promise<void>
}

function createDefaultValues(): GoalFormValues {
  return {
    title: '',
    startValue: 0,
    targetValue: 0,
    unit: 'kg',
    targetDate: '',
    notes: '',
  }
}

export function GoalFormDialog({
  open,
  title,
  description,
  submitLabel,
  goal,
  onOpenChange,
  onSubmit,
}: GoalFormDialogProps) {
  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<GoalFormValues>({
    resolver: zodResolver(goalFormSchema),
    defaultValues: createDefaultValues(),
  })

  const selectedUnit = watch('unit')

  useEffect(() => {
    if (!open) {
      reset(createDefaultValues())
      return
    }

    if (goal) {
      reset({
        title: goal.title,
        startValue: goal.startValue ?? 0,
        targetValue: goal.targetValue,
        unit: goal.unit as GoalFormValues['unit'],
        targetDate: goal.targetDate ? goal.targetDate.split('T')[0] : '',
        notes: goal.strategyNotes ?? '',
      })
      return
    }

    reset(createDefaultValues())
  }, [goal, open, reset])

  async function handleFormSubmit(values: GoalFormValues) {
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
                <label htmlFor="goal-title" className="text-sm font-medium text-foreground">
                  Titulo da meta
                </label>
                <Input {...field} id="goal-title" autoFocus placeholder="Ex: Agachamento livre" aria-invalid={errors.title ? 'true' : 'false'} />
                {errors.title ? <p className="text-sm text-destructive">{errors.title.message}</p> : null}
              </div>
            )}
          />

          <Controller
            name="unit"
            control={control}
            render={({ field }) => (
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Unidade</label>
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
            name="startValue"
            label="Marca inicial / atual"
            control={control}
            unit={selectedUnit}
            error={errors.startValue?.message}
          />

          <GoalValueField
            name="targetValue"
            label="Meta a ser alcancada"
            control={control}
            unit={selectedUnit}
            error={errors.targetValue?.message}
          />

          <Controller
            name="targetDate"
            control={control}
            render={({ field }) => (
              <div className="space-y-2">
                <label htmlFor="goal-target-date" className="text-sm font-medium text-foreground">
                  Data alvo
                </label>
                <Input
                  {...field}
                  id="goal-target-date"
                  type="date"
                  aria-invalid={errors.targetDate ? 'true' : 'false'}
                />
                {errors.targetDate ? (
                  <p className="text-sm text-destructive">{errors.targetDate.message}</p>
                ) : null}
              </div>
            )}
          />

          <Controller
            name="notes"
            control={control}
            render={({ field }) => (
              <div className="space-y-2">
                <label htmlFor="goal-notes" className="text-sm font-medium text-foreground">
                  Notas / estrategia
                </label>
                <textarea
                  {...field}
                  id="goal-notes"
                  rows={4}
                  placeholder="Adicione detalhes ou estrategia aqui"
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
