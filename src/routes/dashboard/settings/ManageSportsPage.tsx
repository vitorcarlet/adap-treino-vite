import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { FloatingActionButton } from '@/components/ui/floating-action-button'
import { sportsApi } from '@/lib/api/sports'
import type { Sport } from '@/types/api'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Loader2, Pencil, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

type SportWithCounters = Sport & {
  _count?: {
    athletes?: number
    trainingModels?: number
  }
}

function isSportWithCounters(value: unknown): value is SportWithCounters {
  if (!value || typeof value !== 'object') return false

  const candidate = value as { id?: unknown; name?: unknown }
  return typeof candidate.id === 'number' && typeof candidate.name === 'string'
}

function normalizeSportsPayload(payload: unknown): SportWithCounters[] {
  const rawSports =
    payload && typeof payload === 'object' && 'data' in payload
      ? (payload as { data?: unknown }).data
      : payload

  if (!Array.isArray(rawSports)) return []

  return rawSports.filter(isSportWithCounters)
}

export default function ManageSportsPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedSport, setSelectedSport] = useState<SportWithCounters | null>(null)
  const [sportName, setSportName] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [deletingSportId, setDeletingSportId] = useState<number | null>(null)

  const {
    data: rawSports = [],
    isLoading,
    error,
  } = useQuery<SportWithCounters[], Error>({
    queryKey: ['sports'],
    queryFn: async () => {
      const response = await sportsApi.getAll()
      return normalizeSportsPayload(response)
    },
  })

  const sports = useMemo(
    () => [...rawSports].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
    [rawSports]
  )

  const createSport = useMutation<unknown, Error, string>({
    mutationFn: (name) => sportsApi.create({ name }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sports'] }),
  })

  const updateSport = useMutation<unknown, Error, { id: number; name: string }>({
    mutationFn: ({ id, name }) => sportsApi.update(id, { name }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sports'] }),
  })

  const deleteSport = useMutation<unknown, Error, number>({
    mutationFn: (id) => sportsApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sports'] }),
  })

  const isSaving = createSport.isPending || updateSport.isPending
  const canSubmit = sportName.trim().length >= 2 && !isSaving

  function closeDialog() {
    setIsDialogOpen(false)
    setSelectedSport(null)
    setSportName('')
    setFormError(null)
  }

  function openCreateDialog() {
    setSelectedSport(null)
    setSportName('')
    setFormError(null)
    setIsDialogOpen(true)
  }

  function openEditDialog(sport: SportWithCounters) {
    setSelectedSport(sport)
    setSportName(sport.name)
    setFormError(null)
    setIsDialogOpen(true)
  }

  async function handleSubmitSport(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const normalizedName = sportName.trim()
    if (normalizedName.length < 2) {
      setFormError('Digite pelo menos 2 caracteres para o nome do esporte.')
      return
    }

    try {
      if (selectedSport) {
        await updateSport.mutateAsync({ id: selectedSport.id, name: normalizedName })
        toast.success('Esporte atualizado com sucesso!')
      } else {
        await createSport.mutateAsync(normalizedName)
        toast.success('Esporte criado com sucesso!')
      }

      closeDialog()
    } catch (mutationError) {
      const message =
        mutationError instanceof Error
          ? mutationError.message
          : 'Nao foi possivel salvar o esporte.'
      setFormError(message)
      toast.error(message)
    }
  }

  async function handleDeleteSport(sport: SportWithCounters) {
    const confirmed = window.confirm(
      `Tem certeza que deseja deletar o esporte "${sport.name}"? Esta acao nao pode ser desfeita.`
    )

    if (!confirmed) return

    try {
      setDeletingSportId(sport.id)
      await deleteSport.mutateAsync(sport.id)
      toast.success('Esporte deletado com sucesso!')
    } catch (mutationError) {
      const message =
        mutationError instanceof Error
          ? mutationError.message
          : 'Nao foi possivel deletar o esporte.'
      toast.error(message)
    } finally {
      setDeletingSportId(null)
    }
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="sticky top-0 z-10 border-b border-border/80 bg-primary px-4 py-5 text-primary-foreground shadow-sm">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={() => navigate('/dashboard/settings')}
            className="border border-primary-foreground/30 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20"
            aria-label="Voltar"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={2.25} />
          </Button>
          <h1 className="text-3xl font-bold text-primary-foreground">Gerenciar Esportes</h1>
        </div>
      </div>

      <div className="mx-auto mt-4 max-w-4xl space-y-4 p-4">
        {isLoading && (
          <div className="flex justify-center py-12">
            <Loader2 className="animate-spin text-primary" size={32} />
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            Nao foi possivel carregar os esportes: {error.message}
          </div>
        )}

        {!isLoading && !error && sports.length === 0 && (
          <div className="rounded-2xl border border-border bg-card p-6 text-center">
            <p className="text-sm text-muted-foreground">
              Nenhum esporte cadastrado ate o momento.
            </p>
            <Button
              type="button"
              onClick={openCreateDialog}
              className="mt-4 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Criar primeiro esporte
            </Button>
          </div>
        )}

        {!isLoading &&
          !error &&
          sports.map((sport) => {
            const athleteCount = sport._count?.athletes
            const modelCount = sport._count?.trainingModels
            const hasCounters = athleteCount !== undefined || modelCount !== undefined
            const isDeleting = deletingSportId === sport.id && deleteSport.isPending

            return (
              <article
                key={sport.id}
                className="rounded-3xl border border-border bg-card px-4 py-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <h2 className="text-3xl font-bold text-foreground">{sport.name}</h2>
                    {hasCounters && (
                      <div className="flex flex-wrap gap-2">
                        <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                          {athleteCount ?? 0} atletas
                        </span>
                        <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                          {modelCount ?? 0} modelos
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => openEditDialog(sport)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-secondary text-secondary-foreground transition-colors hover:bg-secondary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      aria-label={`Editar esporte ${sport.name}`}
                    >
                      <Pencil size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSport(sport)}
                      disabled={isDeleting}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-destructive/50 bg-destructive/15 text-destructive transition-colors hover:bg-destructive/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
                      aria-label={`Deletar esporte ${sport.name}`}
                    >
                      {isDeleting ? (
                        <Loader2 size={18} className="animate-spin" />
                      ) : (
                        <Trash2 size={18} />
                      )}
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
      </div>

      <FloatingActionButton
        label="Novo esporte"
        ariaLabel="Criar novo esporte"
        onClick={openCreateDialog}
      />

      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          if (!open) closeDialog()
        }}
      >
        <DialogContent className="w-[calc(100%-2rem)] max-w-xl rounded-xl border border-border bg-card p-0">
          <DialogTitle className="px-6 pt-6 text-3xl font-bold text-foreground">
            {selectedSport ? 'Editar Esporte' : 'Novo Esporte'}
          </DialogTitle>

          <form onSubmit={handleSubmitSport} className="space-y-4 px-6 pb-6 pt-4">
            <input
              type="text"
              value={sportName}
              onChange={(event) => {
                setSportName(event.target.value)
                if (formError) setFormError(null)
              }}
              placeholder="Nome do esporte"
              className="h-14 w-full rounded-xl border border-input bg-background px-4 text-base text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
              autoFocus
            />

            {formError && <p className="text-sm text-destructive">{formError}</p>}

            <Button
              type="submit"
              disabled={!canSubmit}
              className="h-14 w-full rounded-full bg-primary text-base font-bold text-primary-foreground hover:bg-primary/90"
            >
              {isSaving ? <Loader2 className="mr-2 animate-spin" size={18} /> : null}
              {selectedSport ? 'SALVAR ESPORTE' : 'CRIAR ESPORTE'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
