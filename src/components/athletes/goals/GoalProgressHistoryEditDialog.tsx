import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import {
  goalProgressHistoryEditSchema,
  type GoalProgressHistoryEditFormValues,
} from '@/schemas/athleteGoalsSchema'
import type { GoalHistoryEntry } from '@/types/api'
import { formatDisplayValue, isoToDatetimeLocalValue } from '@/utils/goalFormatters'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'

interface GoalProgressHistoryEditDialogProps {
  open: boolean
  entry: GoalHistoryEntry | null
  unit: string
  onOpenChange: (open: boolean) => void
  onSubmit: (values: GoalProgressHistoryEditFormValues) => Promise<void>
  isSubmitting?: boolean
}

export function GoalProgressHistoryEditDialog({
  open,
  entry,
  unit,
  onOpenChange,
  onSubmit,
  isSubmitting = false,
}: GoalProgressHistoryEditDialogProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting: formSubmitting },
  } = useForm<GoalProgressHistoryEditFormValues>({
    resolver: zodResolver(goalProgressHistoryEditSchema),
    defaultValues: {
      dateRecorded: '',
      notes: '',
    },
  })

  useEffect(() => {
    if (!open) {
      reset({ dateRecorded: '', notes: '' })
      return
    }
    if (entry) {
      reset({
        dateRecorded: isoToDatetimeLocalValue(entry.date),
        notes: entry.notes ?? '',
      })
    }
  }, [open, entry, reset])

  const busy = isSubmitting || formSubmitting

  async function handleFormSubmit(values: GoalProgressHistoryEditFormValues) {
    await onSubmit(values)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="z-61 max-w-xl rounded-3xl border border-border bg-card p-0"
        backdropClassName="z-60"
      >
        <DialogTitle className="pr-12">Editar registro</DialogTitle>
        <DialogDescription className="pb-2 pr-12">
          Ajuste a data ou a observacao desta atualizacao no historico da meta.
          {entry ? (
            <span className="mt-1 block font-medium text-foreground">
              Valor: {formatDisplayValue(entry.value, unit)}
            </span>
          ) : null}
        </DialogDescription>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5 p-6 pt-2">
          <Controller
            name="dateRecorded"
            control={control}
            render={({ field }) => (
              <div className="space-y-2">
                <label htmlFor="goal-history-date" className="text-sm font-medium text-foreground">
                  Data e hora
                </label>
                <input
                  {...field}
                  id="goal-history-date"
                  type="datetime-local"
                  step={60}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:ring-[3px] focus-visible:ring-ring/50"
                />
                {errors.dateRecorded ? (
                  <p className="text-sm text-destructive">{errors.dateRecorded.message}</p>
                ) : null}
              </div>
            )}
          />

          <Controller
            name="notes"
            control={control}
            render={({ field }) => (
              <div className="space-y-2">
                <label htmlFor="goal-history-notes" className="text-sm font-medium text-foreground">
                  Observacao
                </label>
                <p className="text-xs text-muted-foreground">Deixe em branco para remover a observacao.</p>
                <textarea
                  {...field}
                  id="goal-history-notes"
                  rows={4}
                  placeholder="Detalhes desta medicao"
                  className="flex min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
                />
                {errors.notes ? <p className="text-sm text-destructive">{errors.notes.message}</p> : null}
              </div>
            )}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>
              Cancelar
            </Button>
            <Button type="submit" disabled={busy || !entry}>
              {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Salvar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
