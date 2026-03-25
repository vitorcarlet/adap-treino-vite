import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import type { PersonalRecordSummary } from '@/types/api'
import { formatDate, formatDisplayValue } from '@/utils/goalFormatters'
import { Pencil, Trash2, Trophy } from 'lucide-react'

interface PersonalRecordsSectionProps {
  records: PersonalRecordSummary[]
  onCreateRecord: () => void
  onEditRecord: (record: PersonalRecordSummary) => void
  onDeleteRecord: (record: PersonalRecordSummary) => void
}

export function PersonalRecordsSection({
  records,
  onCreateRecord,
  onEditRecord,
  onDeleteRecord,
}: PersonalRecordsSectionProps) {
  if (records.length === 0) {
    return (
      <Card className="rounded-2xl border border-dashed border-gray-300 bg-white dark:border-gray-700 dark:bg-gray-900">
        <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
          <Trophy className="h-10 w-10 text-blue-600 dark:text-blue-400" />
          <div className="space-y-2">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Nenhum recorde registrado</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Registre um recorde pessoal para acompanhar as evolucoes mais marcantes.
            </p>
          </div>
          <Button type="button" onClick={onCreateRecord}>
            Criar Recorde
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {records.map((record) => (
        <Card key={record.id} className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
          <CardContent className="flex items-start justify-between gap-4 p-5">
            <div className="space-y-1">
              <p className="text-lg font-semibold text-gray-900 dark:text-white">{record.title}</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {formatDisplayValue(record.value, record.unit)}
              </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{formatDate(record.dateAchieved)}</p>
              {record.notes ? (
                <p className="pt-2 text-sm text-gray-600 dark:text-gray-400">{record.notes}</p>
              ) : null}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onEditRecord(record)}
                className="rounded-full p-2 text-blue-600 transition hover:bg-blue-500/10 dark:text-blue-400"
                aria-label={`Editar recorde ${record.title}`}
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onDeleteRecord(record)}
                className="rounded-full p-2 text-red-500 transition hover:bg-red-500/10"
                aria-label={`Excluir recorde ${record.title}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
