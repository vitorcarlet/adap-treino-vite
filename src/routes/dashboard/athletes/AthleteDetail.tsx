import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { DocumentAttachmentViewer } from '@/components/athletes/DocumentAttachmentViewer'
import { useAthlete, useDeleteAthlete } from '@/hooks/useAthletes'
import { dateToAge, formatDate, formatGender } from '@/utils/formatations'
import toAssetUrl from '@/utils/toAssetUrl'
import { ArrowLeft, Calendar, FileText, Loader2, Pencil, Target, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

interface AthleteAttachment {
  id: number | string
  fileName: string
  filePath: string
  fileType: string
  fileSize?: number
}

interface AthleteDocumentLike {
  id?: number | string
  title?: string
  type?: string
  description?: string | null
  issuedAt?: string | null
  validUntil?: string | null
  expiresAt?: string | null
  fileUrl?: string | null
  filePath?: string | null
  fileName?: string | null
  attachments?: AthleteAttachment[]
}

function getInitials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (!words.length) return '?'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase()
}

function getAthleteDocuments(athlete: unknown): AthleteDocumentLike[] {
  const athleteRecord = athlete as {
    attachments?: unknown
    documents?: unknown
    pendingDocuments?: unknown
    athleteDocuments?: unknown
  }

  if (Array.isArray(athleteRecord.attachments)) {
    return athleteRecord.attachments as AthleteDocumentLike[]
  }
  if (Array.isArray(athleteRecord.documents)) {
    return athleteRecord.documents as AthleteDocumentLike[]
  }
  if (Array.isArray(athleteRecord.pendingDocuments)) {
    return athleteRecord.pendingDocuments as AthleteDocumentLike[]
  }
  if (Array.isArray(athleteRecord.athleteDocuments)) {
    return athleteRecord.athleteDocuments as AthleteDocumentLike[]
  }

  return []
}

export default function AthleteDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const athleteId = Number(id)
  const { data: athlete, isLoading } = useAthlete(athleteId)
  const deleteAthlete = useDeleteAthlete()
  const [selectedDocId, setSelectedDocId] = useState<number | null>(null)

  async function handleDelete() {
    if (!athlete) return
    const confirmed = window.confirm('Tem certeza que deseja excluir este atleta?')
    if (!confirmed) return

    try {
      await deleteAthlete.mutateAsync(athlete.id)
      navigate('/dashboard/athletes', { replace: true })
    } catch (error) {
      console.error('Erro ao excluir atleta:', error)
    }
  }

  if (isLoading || !athlete) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={30} />
      </div>
    )
  }

  const documents = getAthleteDocuments(athlete)

  const selectedDoc = selectedDocId
    ? documents.find((doc) => (doc.id ?? null) === selectedDocId)
    : null

  return (
    <div className="min-h-screen bg-slate-50 pb-12 dark:bg-slate-950">
      <div className="relative overflow-hidden bg-linear-to-br from-blue-600 via-cyan-500 to-emerald-500 px-4 pb-10 pt-4 text-white">
        <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/15 blur-2xl" />
        <div className="absolute -bottom-20 -left-10 h-44 w-44 rounded-full bg-blue-900/20 blur-2xl" />

        <div className="relative z-10 flex items-center justify-between">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/dashboard/athletes')}
            className="text-white hover:bg-white/20"
            aria-label="Voltar"
          >
            <ArrowLeft className="h-5 w-5 shrink-0 text-white" strokeWidth={2.25} />
          </Button>

          <Button
            variant="outline"
            className="border-white/50 bg-white/10 text-white hover:bg-white/20"
            onClick={() => navigate(`/dashboard/athletes/${athlete.id}/edit`)}
          >
            <Pencil size={16} className="mr-2" />
            Editar
          </Button>
        </div>

        <div className="relative z-10 mt-6 flex items-center gap-4">
          <Avatar
            src={toAssetUrl(athlete.photo) || undefined}
            alt={athlete.name}
            fallback={getInitials(athlete.name)}
            className="h-24 w-24 border-4 border-white/50 shadow-xl"
          />
          <div className="space-y-1">
            <h1 className="text-2xl font-bold leading-tight">{athlete.name}</h1>
            <p className="text-sm text-white/90">
              {formatGender(athlete.gender)} •{' '}
              {athlete.birthDate ? `${dateToAge(athlete.birthDate)} anos` : 'Idade nao informada'}
            </p>
            <p className="text-xs text-white/80">Cadastrado em {formatDate(athlete.createdAt)}</p>
          </div>
        </div>
      </div>

      <div className="mt-2 space-y-4 px-4">
        <Card className="rounded-2xl">
          <CardContent className="grid grid-cols-2 gap-3 p-4">
            <div className="rounded-xl border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-900">
              <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Altura
              </p>
              <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {athlete.height ?? '-'} cm
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-900">
              <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Peso
              </p>
              <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {athlete.weight ?? '-'} kg
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-900">
              <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Nascimento
              </p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {formatDate(athlete.birthDate)}
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-900">
              <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Idade
              </p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {dateToAge(athlete.birthDate)}
              </p>
            </div>
            <div className="col-span-2 rounded-xl border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-900">
              <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Genero
              </p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {formatGender(athlete.gender)}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="space-y-3 p-4">
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-200">Esportes</h2>
            {athlete.sports.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {athlete.sports.map((athleteSport) => (
                  <span
                    key={athleteSport.id}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      athleteSport.isMain
                        ? 'bg-blue-600 text-white'
                        : 'border border-gray-300 bg-white text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                    }`}
                  >
                    {athleteSport.name}
                    {athleteSport.isMain ? ' • Principal' : ''}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">Nenhum esporte vinculado.</p>
            )}
          </CardContent>
        </Card>

        {athlete.notes && (
          <Card className="rounded-2xl">
            <CardContent className="p-4">
              <h2 className="mb-2 text-sm font-semibold text-gray-800 dark:text-gray-200">
                Observacoes
              </h2>
              <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                {athlete.notes}
              </p>
            </CardContent>
          </Card>
        )}

        <Card className="rounded-2xl">
          <CardContent className="space-y-3 p-4">
            <div className="flex items-center gap-2">
              <FileText size={16} className="text-blue-600" />
              <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-200">Documentos</h2>
            </div>

            {documents.length > 0 ? (
              <div className="space-y-2">
                {documents.map((doc, index) => {
                  const validUntil = doc.validUntil || doc.expiresAt || null
                  const hasAttachments = doc.attachments && doc.attachments.length > 0

                  return (
                    <div
                      key={String(doc.id ?? index)}
                      onClick={() => {
                        if (hasAttachments) {
                          setSelectedDocId(doc.id as number)
                        }
                      }}
                      className={`rounded-xl border border-gray-200 bg-white p-3 transition-all dark:border-gray-800 dark:bg-gray-900 ${
                        hasAttachments
                          ? 'cursor-pointer hover:border-blue-400 hover:shadow-md dark:hover:border-blue-500'
                          : 'opacity-60'
                      }`}
                    >
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {doc.title || 'Documento'}
                      </p>

                      <div className="mt-1 flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                        <Calendar size={12} />
                        <span>Validade: {formatDate(validUntil)}</span>
                      </div>

                      {hasAttachments && (
                        <>
                          <p className="mt-1 text-xs text-gray-600 dark:text-gray-300">
                            {doc.attachments!.length} arquivo
                            {doc.attachments!.length !== 1 ? 's' : ''}
                          </p>
                          <p className="mt-2 text-xs font-semibold text-blue-600 dark:text-blue-400">
                            Clique para visualizar
                          </p>
                        </>
                      )}
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Nenhum documento disponivel para este atleta.
              </p>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-2 pb-4">
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => navigate(`/dashboard/athletes/${athlete.id}/edit`)}
          >
            <Pencil size={16} />
            Editar atleta
          </Button>
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => navigate(`/dashboard/athletes/${athlete.id}/goals`)}
          >
            <Target size={16} />
            Ver metas
          </Button>
          <Button variant="destructive" className="gap-2" onClick={handleDelete}>
            <Trash2 size={16} />
            Excluir atleta
          </Button>
        </div>
      </div>

      {selectedDoc && selectedDoc.attachments && selectedDoc.attachments.length > 0 && (
        <DocumentAttachmentViewer
          attachments={selectedDoc.attachments}
          documentTitle={selectedDoc.title || 'Documento'}
          isOpen={!!selectedDocId}
          onClose={() => setSelectedDocId(null)}
        />
      )}
    </div>
  )
}
