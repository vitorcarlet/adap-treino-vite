import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { MultiSelectAutocomplete, type MultiSelectOption } from '@/components/ui/multi-select-autocomplete'
import { athletesApi } from '@/lib/api/athletes'
import type { AthleteGroup, CreateAthleteGroupRequest } from '@/types/api'
import { useQuery } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import { useEffect, useMemo } from 'react'
import { Controller, useForm } from 'react-hook-form'

interface AthleteGroupDialogProps {
  open: boolean
  group: AthleteGroup | null
  onOpenChange: (open: boolean) => void
  onSubmit: (data: CreateAthleteGroupRequest) => Promise<void>
}

interface AthleteGroupFormValues {
  name: string
  description: string
  athleteIds: number[]
}

export function AthleteGroupDialog({
  open,
  group,
  onOpenChange,
  onSubmit,
}: AthleteGroupDialogProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AthleteGroupFormValues>({
    defaultValues: {
      name: '',
      description: '',
      athleteIds: [],
    },
  })

  const {
    data: athletes = [],
    isLoading: athletesLoading,
    error: athletesError,
  } = useQuery({
    queryKey: ['athletes'],
    queryFn: () => athletesApi.getAll(),
    enabled: open,
  })

  useEffect(() => {
    if (!open) return

    reset({
      name: group?.name ?? '',
      description: group?.description ?? '',
      athleteIds: group?.members.map((member) => member.athlete.id) ?? [],
    })
  }, [group, open, reset])

  const athleteOptions = useMemo<MultiSelectOption[]>(
    () =>
      athletes.map((athlete) => ({
        value: athlete.id,
        label: athlete.name,
        avatar: athlete.photo ?? null,
      })),
    [athletes]
  )

  async function handleFormSubmit(values: AthleteGroupFormValues) {
    await onSubmit({
      name: values.name.trim(),
      description: values.description.trim() || undefined,
      athleteIds: values.athleteIds,
    })

    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl rounded-2xl border border-border bg-card p-0">
        <DialogTitle className="pr-12">
          {group ? 'Editar Grupo de Atletas' : 'Novo Grupo de Atletas'}
        </DialogTitle>
        <DialogDescription className="pb-2 pr-12">
          Defina um nome, opcionalmente uma descrição e selecione os atletas que farão parte
          do grupo.
        </DialogDescription>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5 p-6 pt-2">
          <Controller
            name="name"
            control={control}
            rules={{
              required: 'Nome é obrigatório.',
              validate: (value) =>
                value.trim().length >= 2 || 'Digite pelo menos 2 caracteres para o nome do grupo.',
            }}
            render={({ field }) => (
              <div className="space-y-2">
                <label htmlFor="athlete-group-name" className="text-sm font-medium text-foreground">
                  Nome do grupo
                </label>
                <Input
                  {...field}
                  id="athlete-group-name"
                  autoFocus
                  placeholder="Ex: Fut Senior Quarta"
                  aria-invalid={errors.name ? 'true' : 'false'}
                />
                {errors.name ? (
                  <p className="text-sm text-destructive">{errors.name.message}</p>
                ) : null}
              </div>
            )}
          />

          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <div className="space-y-2">
                <label
                  htmlFor="athlete-group-description"
                  className="text-sm font-medium text-foreground"
                >
                  Descrição
                </label>
                <textarea
                  {...field}
                  id="athlete-group-description"
                  rows={3}
                  placeholder="Adicione detalhes sobre o grupo"
                  className="flex min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
                />
              </div>
            )}
          />

          <Controller
            name="athleteIds"
            control={control}
            rules={{
              validate: (value) =>
                value.length > 0 || 'Selecione pelo menos um atleta para o grupo.',
            }}
            render={({ field }) => (
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Atletas</label>
                <MultiSelectAutocomplete
                  options={athleteOptions}
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Selecione os atletas..."
                  loading={athletesLoading}
                />
                {athletesError ? (
                  <p className="text-sm text-destructive">
                    Nao foi possivel carregar os atletas para selecao.
                  </p>
                ) : null}
                {errors.athleteIds ? (
                  <p className="text-sm text-destructive">{errors.athleteIds.message}</p>
                ) : null}
              </div>
            )}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting || !!athletesError}>
              {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {group ? 'Salvar alteracoes' : 'Criar grupo'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
