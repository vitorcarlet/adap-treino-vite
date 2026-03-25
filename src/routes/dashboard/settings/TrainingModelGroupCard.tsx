import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { trainingModelsApi } from '@/lib/api/training-models'
import type { TrainingModelField } from '@/types/api'
import { DragDropProvider } from '@dnd-kit/react'
import { isSortable, useSortable } from '@dnd-kit/react/sortable'
import {
  ChevronDown,
  Folder,
  GripVertical,
  Pencil,
  Plus,
  SquareCheckBig,
  Trash2,
} from 'lucide-react'
import type { ComponentProps } from 'react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { getTrainingModelFieldTypeLabel } from './training-models.helpers'

interface TrainingModelGroupCardProps {
  modelId: number
  group: TrainingModelField
  index: number
  childFields: TrainingModelField[]
  onEdit: (field: TrainingModelField) => void
  onDelete: (fieldId: string) => void
  onAddChildField: (parentId: string) => void
  onReorderChildren: (children: TrainingModelField[]) => void
}

function GroupChildFieldItem({
  field,
  index,
  onEdit,
  onDelete,
}: Pick<TrainingModelGroupCardProps, 'onEdit' | 'onDelete'> & {
  field: TrainingModelField
  index: number
}) {
  const { ref, handleRef, isDragging } = useSortable({
    id: field.id,
    index,
  })

  return (
    <div
      ref={(node) => ref(node)}
      style={{ opacity: isDragging ? 0.65 : 1 }}
      className="rounded-2xl border border-border bg-background px-3 py-3"
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          ref={(node) => handleRef(node)}
          className="mt-0.5 inline-flex h-8 w-8 shrink-0 cursor-grab items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground active:cursor-grabbing"
          aria-label={`Reordenar campo ${field.label}`}
        >
          <GripVertical className="h-4 w-4" />
        </button>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">{field.label}</p>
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
    </div>
  )
}

export function TrainingModelGroupCard({
  modelId,
  group,
  index,
  childFields,
  onEdit,
  onDelete,
  onAddChildField,
  onReorderChildren,
}: TrainingModelGroupCardProps) {
  const [expanded, setExpanded] = useState(true)
  const [localChildren, setLocalChildren] = useState(childFields)

  const { ref, handleRef, isDragging } = useSortable({
    id: group.id,
    index,
  })

  useEffect(() => {
    setLocalChildren(childFields)
  }, [childFields])

  async function handleDragEnd(
    event: Parameters<NonNullable<ComponentProps<typeof DragDropProvider>['onDragEnd']>>[0]
  ) {
    if (event.canceled) return

    const { source } = event.operation
    if (!isSortable(source)) return

    const { initialIndex, index } = source
    if (initialIndex === index) return

    const reorderedChildren = [...localChildren]
    const [movedChild] = reorderedChildren.splice(initialIndex, 1)
    if (!movedChild) return
    reorderedChildren.splice(index, 0, movedChild)

    const normalizedChildren = reorderedChildren.map((child, currentIndex) => ({
      ...child,
      sortOrder: currentIndex,
    }))

    setLocalChildren(normalizedChildren)
    onReorderChildren(normalizedChildren)

    try {
      await trainingModelsApi.reorderFields(
        modelId,
        normalizedChildren.map((child) => ({
          id: Number(child.id),
          sortOrder: child.sortOrder,
        }))
      )
    } catch (error) {
      setLocalChildren(childFields)
      onReorderChildren(childFields)

      const message =
        error instanceof Error ? error.message : 'Nao foi possivel reordenar os campos.'
      toast.error(message)
    }
  }

  const GroupIcon = group.fieldType === 'expandable-boolean' ? SquareCheckBig : Folder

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
          aria-label={`Reordenar grupo ${group.label}`}
        >
          <GripVertical className="h-5 w-5" />
        </button>

        <div className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <GroupIcon className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-base font-semibold text-foreground">{group.label}</h3>
            <Badge variant="outline">
              {group.fieldType === 'expandable-boolean' ? 'Sim/nao expansivel' : 'Grupo'}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {localChildren.length} {localChildren.length === 1 ? 'campo' : 'campos'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setExpanded((current) => !current)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition-transform hover:bg-accent"
            aria-label={expanded ? 'Recolher grupo' : 'Expandir grupo'}
          >
            <ChevronDown className={`h-4 w-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => onEdit(group)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-accent"
            aria-label={`Editar grupo ${group.label}`}
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(group.id)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-destructive/40 bg-destructive/10 text-destructive transition-colors hover:bg-destructive/15"
            aria-label={`Excluir grupo ${group.label}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        className={`grid transition-[grid-template-rows] duration-200 ${
          expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <div className="overflow-hidden">
          <div className="space-y-4 border-t border-border px-4 py-4">
            {localChildren.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border px-4 py-5 text-sm text-muted-foreground">
                Nenhum campo dentro deste grupo.
              </div>
            ) : (
              <DragDropProvider onDragEnd={handleDragEnd}>
                <div className="space-y-3">
                  {localChildren.map((field, childIndex) => (
                    <GroupChildFieldItem
                      key={field.id}
                      field={field}
                      index={childIndex}
                      onEdit={onEdit}
                      onDelete={onDelete}
                    />
                  ))}
                </div>
              </DragDropProvider>
            )}

            <Button
              type="button"
              variant="outline"
              onClick={() => onAddChildField(group.id)}
              className="h-11 w-full rounded-2xl"
            >
              <Plus className="mr-2 h-4 w-4" />
              Adicionar campo ao grupo
            </Button>
          </div>
        </div>
      </div>
    </article>
  )
}
