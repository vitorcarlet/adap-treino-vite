import { AthleteForm, type AthleteFormInitialData } from '@/components/athletes/AthleteForm'
import type { DocumentEntry } from '@/components/athletes/AthleteDocumentSection'
import { useAthlete, useUpdateAthlete } from '@/hooks/useAthletes'
import { Loader2 } from 'lucide-react'
import { useMemo } from 'react'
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
  type?: string
  title?: string
  issuedAt?: string | null
  validUntil?: string | null
  expiresAt?: string | null
  description?: string | null
  fileUrl?: string | null
  filePath?: string | null
  fileName?: string | null
  attachments?: AthleteAttachment[]
}

function getAthleteDocuments(athlete: unknown): AthleteDocumentLike[] {
  const athleteRecord = athlete as {
    documents?: unknown
    pendingDocuments?: unknown
    athleteDocuments?: unknown
  }

  const fromDocuments = athleteRecord.documents
  const fromPending = athleteRecord.pendingDocuments
  const fromAthleteDocuments = athleteRecord.athleteDocuments

  if (Array.isArray(fromDocuments)) return fromDocuments as AthleteDocumentLike[]
  if (Array.isArray(fromPending)) return fromPending as AthleteDocumentLike[]
  if (Array.isArray(fromAthleteDocuments)) return fromAthleteDocuments as AthleteDocumentLike[]

  return []
}

function normalizeDocument(doc: AthleteDocumentLike, index: number): DocumentEntry {
  const validUntil = doc.validUntil ?? doc.expiresAt ?? ''

  return {
    id: String(doc.id ?? `doc-${index}`),
    type: doc.type || 'outro',
    title: doc.title || 'Documento',
    issuedAt: doc.issuedAt || '',
    validUntil,
    description: doc.description || '',
    file: null,
    fileUrl: doc.fileUrl || doc.filePath || undefined,
    fileName: doc.fileName || undefined,
    attachments: doc.attachments,
  }
}

export default function AthleteEdit() {
  const navigate = useNavigate()
  const params = useParams()
  const id = Number(params.id)
  const { data: athlete, isLoading } = useAthlete(id)
  const updateAthlete = useUpdateAthlete()

  const initialData = useMemo<AthleteFormInitialData | undefined>(() => {
    if (!athlete) return undefined

    const rawDocuments = getAthleteDocuments(athlete)

    return {
      name: athlete.name ?? '',
      birthDate: athlete.birthDate ? athlete.birthDate.slice(0, 10) : '',
      age: athlete.age,
      gender: athlete.gender ?? '',
      height: athlete.height,
      weight: athlete.weight,
      notes: athlete.notes ?? '',
      photo: athlete.photo ?? '',
      sportIds: Array.isArray(athlete.sports) ? athlete.sports.map((sport) => sport.id) : [],
      documents: rawDocuments.map((doc, index) => normalizeDocument(doc, index)),
    }
  }, [athlete])

  async function handleSubmit(formData: FormData) {
    if (!athlete) throw new Error('Atleta nao encontrado')

    await updateAthlete.mutateAsync({
      id: athlete.id,
      data: formData,
    })

    navigate(`/dashboard/athletes/${athlete.id}`)
  }

  if (isLoading || !athlete || !initialData) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={30} />
      </div>
    )
  }

  return (
    <AthleteForm
      key={`edit-${athlete.id}`}
      mode="edit"
      title="Editar atleta"
      submitLabel="Salvar alteracoes"
      pending={updateAthlete.isPending}
      initialData={initialData}
      footerOffsetClass="bottom-16"
      onCancel={() => navigate(`/dashboard/athletes/${athlete.id}`)}
      onSubmit={handleSubmit}
    />
  )
}
