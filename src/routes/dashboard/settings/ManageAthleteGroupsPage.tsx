import { AthleteGroupDialog } from '@/routes/dashboard/settings/AthleteGroupDialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { FloatingActionButton } from '@/components/ui/floating-action-button'
import {
  useAthleteGroups,
  useCreateAthleteGroup,
  useDeleteAthleteGroup,
  useUpdateAthleteGroup,
} from '@/hooks/useAthleteGroups'
import type { AthleteGroup, CreateAthleteGroupRequest } from '@/types/api'
import { ArrowLeft, Loader2, Pencil, Trash2, Users } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

function AthleteAvatarStack({ group }: { group: AthleteGroup }) {
  const visibleMembers = group.members.slice(0, 5)
  const remainingMembers = group.members.length - visibleMembers.length

  return (
    <div className="flex items-center -space-x-2">
      {visibleMembers.map((member) =>
        member.athlete.photo ? (
          <img
            key={member.athlete.id}
            src={member.athlete.photo}
            alt={member.athlete.name}
            className="h-8 w-8 rounded-full border-2 border-card object-cover"
          />
        ) : (
          <span
            key={member.athlete.id}
            className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-card bg-primary/10 text-xs font-semibold text-primary"
            aria-label={member.athlete.name}
          >
            {member.athlete.name.charAt(0).toUpperCase()}
          </span>
        )
      )}

      {remainingMembers > 0 ? (
        <span className="flex h-8 min-w-8 items-center justify-center rounded-full border-2 border-card bg-muted px-2 text-xs font-medium text-muted-foreground">
          +{remainingMembers}
        </span>
      ) : null}
    </div>
  )
}

export default function ManageAthleteGroupsPage() {
  const navigate = useNavigate()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedGroup, setSelectedGroup] = useState<AthleteGroup | null>(null)
  const [deletingGroupId, setDeletingGroupId] = useState<number | null>(null)

  const {
    data: groups = [],
    isLoading,
    error,
  } = useAthleteGroups()

  const createAthleteGroup = useCreateAthleteGroup()
  const updateAthleteGroup = useUpdateAthleteGroup()
  const deleteAthleteGroup = useDeleteAthleteGroup()

  const isSaving = createAthleteGroup.isPending || updateAthleteGroup.isPending

  function openCreateDialog() {
    setSelectedGroup(null)
    setIsDialogOpen(true)
  }

  function openEditDialog(group: AthleteGroup) {
    setSelectedGroup(group)
    setIsDialogOpen(true)
  }

  async function handleSubmitGroup(data: CreateAthleteGroupRequest) {
    try {
      if (selectedGroup) {
        await updateAthleteGroup.mutateAsync({ id: selectedGroup.id, data })
        toast.success('Grupo atualizado com sucesso!')
      } else {
        await createAthleteGroup.mutateAsync(data)
        toast.success('Grupo criado com sucesso!')
      }
    } catch (mutationError) {
      const message =
        mutationError instanceof Error
          ? mutationError.message
          : 'Nao foi possivel salvar o grupo.'

      toast.error(message)
      throw mutationError
    }
  }

  async function handleDeleteGroup(group: AthleteGroup) {
    const confirmed = window.confirm(
      `Tem certeza que deseja deletar "${group.name}"? O grupo sera removido, mas os atletas permanecerao no sistema.`
    )

    if (!confirmed) return

    try {
      setDeletingGroupId(group.id)
      await deleteAthleteGroup.mutateAsync(group.id)
      toast.success('Grupo deletado com sucesso!')
    } catch (mutationError) {
      const message =
        mutationError instanceof Error
          ? mutationError.message
          : 'Nao foi possivel deletar o grupo.'

      toast.error(message)
    } finally {
      setDeletingGroupId(null)
    }
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="sticky top-0 z-10 flex min-h-18 items-center border-b border-border/80 bg-primary px-4 text-primary-foreground shadow-sm dark:bg-gray-800 dark:text-gray-100">
        <div className="flex w-full items-center gap-2">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={() => navigate('/dashboard/settings')}
            className="shrink-0 border border-primary-foreground/30 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20 dark:border-white/20 dark:bg-white/10 dark:text-gray-100 dark:hover:bg-white/20"
            aria-label="Voltar"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={2.25} />
          </Button>
          <h1 className="m-0 text-3xl font-bold leading-tight text-primary-foreground dark:text-gray-100">
            Grupos de Atletas
          </h1>
        </div>
      </div>

      <div className="mx-auto mt-4 max-w-4xl space-y-4 p-4">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="animate-spin text-primary" size={32} />
          </div>
        ) : null}

        {error ? (
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            Nao foi possivel carregar os grupos de atletas: {error.message}
          </div>
        ) : null}

        {!isLoading && !error && groups.length === 0 ? (
          <Card className="rounded-3xl border border-border bg-card">
            <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Users className="h-8 w-8" />
              </span>
              <div className="space-y-2">
                <h2 className="text-xl font-semibold text-foreground">Nenhum grupo cadastrado</h2>
                <p className="text-sm text-muted-foreground">
                  Crie grupos para facilitar o gerenciamento de treinos e selecoes em lote.
                </p>
              </div>
              <Button type="button" onClick={openCreateDialog}>
                Adicionar grupo
              </Button>
            </CardContent>
          </Card>
        ) : null}

        {!isLoading && !error
          ? groups.map((group) => {
              const isDeleting = deletingGroupId === group.id && deleteAthleteGroup.isPending

              return (
                <article
                  key={group.id}
                  className="rounded-3xl border border-border bg-card px-4 py-5 shadow-sm transition-[transform,box-shadow,background-color] hover:bg-gray-50 hover:shadow-md dark:hover:bg-gray-800/60"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <h2 className="text-2xl font-bold text-foreground">{group.name}</h2>
                        {group.description ? (
                          <p className="text-sm text-muted-foreground">{group.description}</p>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <Badge variant="outline">{group.members.length} atletas</Badge>
                        <AthleteAvatarStack group={group} />
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => openEditDialog(group)}
                        disabled={isSaving}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-secondary text-secondary-foreground transition-[colors,filter] hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
                        aria-label={`Editar grupo ${group.name}`}
                      >
                        <Pencil size={18} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteGroup(group)}
                        disabled={isDeleting}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-destructive/50 bg-destructive/15 text-destructive transition-colors hover:bg-destructive/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
                        aria-label={`Deletar grupo ${group.name}`}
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
            })
          : null}
      </div>

      {groups.length > 0 ? <FloatingActionButton label="Novo grupo" onClick={openCreateDialog} /> : null}

      <AthleteGroupDialog
        open={isDialogOpen}
        group={selectedGroup}
        onOpenChange={(open) => {
          setIsDialogOpen(open)

          if (!open) {
            setSelectedGroup(null)
          }
        }}
        onSubmit={handleSubmitGroup}
      />
    </div>
  )
}
