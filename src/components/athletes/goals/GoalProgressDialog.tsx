import { GoalValueField } from '@/components/athletes/goals/GoalValueField'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { goalProgressSchema, type GoalProgressFormValues } from '@/schemas/athleteGoalsSchema'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'

interface GoalProgressDialogProps {
  open: boolean
  unit: string
  onOpenChange: (open: boolean) => void
  onSubmit: (values: GoalProgressFormValues) => Promise<void>
}

const defaultValues: GoalProgressFormValues = {
  currentValue: 0,
  notes: '',
}

export function GoalProgressDialog({
  open,
  unit,
  onOpenChange,
  onSubmit,
}: GoalProgressDialogProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<GoalProgressFormValues>({
    resolver: zodResolver(goalProgressSchema),
    defaultValues,
  })

  useEffect(() => {
    if (!open) {
      reset(defaultValues)
    }
  }, [open, reset])

  async function handleFormSubmit(values: GoalProgressFormValues) {
    await onSubmit(values)
    reset(defaultValues)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl rounded-3xl border border-border bg-card p-0">
        <DialogTitle className="pr-12">Atualizar Progresso</DialogTitle>
        <DialogDescription className="pb-2 pr-12">
          Registre a marca mais recente para alimentar o historico e o grafico da meta.
        </DialogDescription>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5 p-6 pt-2">
          <GoalValueField
            name="currentValue"
            label="Valor atual"
            control={control}
            unit={unit}
            error={errors.currentValue?.message}
            autoFocus
          />

          <Controller
            name="notes"
            control={control}
            render={({ field }) => (
              <div className="space-y-2">
                <label htmlFor="goal-progress-notes" className="text-sm font-medium text-foreground">
                  Notas
                </label>
                <textarea
                  {...field}
                  id="goal-progress-notes"
                  rows={4}
                  placeholder="Adicione detalhes sobre esta atualizacao"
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
              Salvar atualizacao
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
