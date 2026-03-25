import {
  AthleteDocumentSection,
  type DocumentEntry,
} from '@/components/athletes/AthleteDocumentSection'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { sportsApi } from '@/lib/api/sports'
import { compressImageForUpload } from '@/lib/imageCompression'
import { createAthleteFormSchema, type AthleteFormSchema } from '@/schemas/athleteFormSchema'
import type { Sport } from '@/types/api'
import toAssetUrl from '@/utils/toAssetUrl'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, ImagePlus, Loader2, Save } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'

export type GenderValue = 'male' | 'female' | 'other' | ''

export interface AthleteFormInitialData {
  name?: string
  birthDate?: string
  age?: number | null
  gender?: GenderValue | null
  height?: number | null
  weight?: number | null
  notes?: string | null
  photo?: string | null
  sportIds?: number[]
  documents?: DocumentEntry[]
}

interface AthleteFormProps {
  mode: 'create' | 'edit'
  title: string
  submitLabel: string
  pending: boolean
  onCancel: () => void
  onSubmit: (formData: FormData) => Promise<void>
  initialData?: AthleteFormInitialData
  requireSportSelection?: boolean
  footerOffsetClass?: string
}

const DEFAULT_VALUES: AthleteFormSchema = {
  name: '',
  birthDate: '',
  age: '',
  gender: '',
  height: '',
  weight: '',
  notes: '',
  photo: '',
  sportIds: [],
}

function getAgeFromBirthDate(dateValue: string) {
  if (!dateValue) return ''

  const birth = new Date(dateValue)
  if (Number.isNaN(birth.getTime())) return ''

  const now = new Date()
  let age = now.getFullYear() - birth.getFullYear()
  const monthDiff = now.getMonth() - birth.getMonth()
  const dayDiff = now.getDate() - birth.getDate()

  if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
    age -= 1
  }

  if (age < 0) return ''
  return String(age)
}

function getBirthDateFromAge(ageValue: number) {
  const now = new Date()
  const birthDate = new Date(now.getFullYear() - ageValue, now.getMonth(), now.getDate())
  return birthDate.toISOString().slice(0, 10)
}

function getInitials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (!words.length) return '?'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase()
}

export function AthleteForm({
  mode,
  title,
  submitLabel,
  pending,
  onCancel,
  onSubmit,
  initialData,
  requireSportSelection = mode === 'create',
  // footerOffsetClass,
}: AthleteFormProps) {
  const formSchema = useMemo(
    () => createAthleteFormSchema(requireSportSelection),
    [requireSportSelection]
  )

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    getValues,
    clearErrors,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<AthleteFormSchema>({
    defaultValues: DEFAULT_VALUES,
    resolver: zodResolver(formSchema),
    mode: 'onChange',
    reValidateMode: 'onChange',
  })

  const { data: sports = [] } = useQuery<Sport[]>({
    queryKey: ['sports'],
    queryFn: async () => {
      const response = await sportsApi.getAll()
      const responseData = (response as { data?: unknown }).data
      return Array.isArray(responseData) ? (responseData as Sport[]) : []
    },
  })

  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState('')
  const [documents, setDocuments] = useState<DocumentEntry[]>([])
  const [formError, setFormError] = useState<string | null>(null)
  const [photoToDelete, setPhotoToDelete] = useState(false)
  const [documentsToDelete, setDocumentsToDelete] = useState<(number | string)[]>([])

  const fileInputRef = useRef<HTMLInputElement>(null)
  const photoObjectUrlRef = useRef<string | null>(null)

  const nameValue = watch('name') ?? ''
  const photoValue = watch('photo') ?? ''
  const selectedSportIds = watch('sportIds') ?? []
  const isBusy = pending || isSubmitting

  useEffect(() => {
    return () => {
      if (photoObjectUrlRef.current) {
        URL.revokeObjectURL(photoObjectUrlRef.current)
        photoObjectUrlRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (mode === 'edit' && initialData) {
      const hydratedBirthDate = initialData.birthDate ?? ''

      reset({
        name: initialData.name ?? '',
        birthDate: hydratedBirthDate,
        age:
          initialData.age !== null && initialData.age !== undefined
            ? String(initialData.age)
            : getAgeFromBirthDate(hydratedBirthDate),
        gender: (initialData.gender ?? '') as GenderValue,
        height:
          initialData.height !== null && initialData.height !== undefined
            ? String(initialData.height)
            : '',
        weight:
          initialData.weight !== null && initialData.weight !== undefined
            ? String(initialData.weight)
            : '',
        notes: initialData.notes ?? '',
        photo: initialData.photo ?? '',
        sportIds: initialData.sportIds ?? [],
      })

      setDocuments(initialData.documents ?? [])
      setPhotoPreview(initialData.photo ?? '')
      setFormError(null)
      clearErrors()

      if (photoObjectUrlRef.current) {
        URL.revokeObjectURL(photoObjectUrlRef.current)
        photoObjectUrlRef.current = null
      }
      setPhotoFile(null)
      return
    }

    if (mode === 'create') {
      reset(DEFAULT_VALUES)
      setDocuments([])
      setPhotoPreview('')
      setFormError(null)
      clearErrors()

      if (photoObjectUrlRef.current) {
        URL.revokeObjectURL(photoObjectUrlRef.current)
        photoObjectUrlRef.current = null
      }
      setPhotoFile(null)
    }
  }, [mode, initialData, reset, clearErrors])

  useEffect(() => {
    if (!photoFile) {
      setPhotoPreview(photoValue)
    }
  }, [photoValue, photoFile])

  const canSubmit =
    nameValue.trim().length > 1 &&
    (!requireSportSelection || selectedSportIds.length > 0) &&
    !isBusy

  // const footerPositionClass = footerOffsetClass ?? (mode === 'edit' ? 'bottom-16' : 'bottom-0')

  function handleBirthDateChange(value: string) {
    setValue('birthDate', value, { shouldDirty: true, shouldValidate: true })
    setValue('age', getAgeFromBirthDate(value), { shouldDirty: true, shouldValidate: true })
  }

  function handleAgeChange(value: string) {
    if (!/^\d{0,3}$/.test(value)) return
    setValue('age', value, { shouldDirty: true, shouldValidate: true })
  }

  function handlePhotoFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0]
    if (!selectedFile) return

    if (photoObjectUrlRef.current) {
      URL.revokeObjectURL(photoObjectUrlRef.current)
    }

    const objectUrl = URL.createObjectURL(selectedFile)
    photoObjectUrlRef.current = objectUrl

    setPhotoFile(selectedFile)
    setPhotoPreview(objectUrl)
    setValue('photo', '', { shouldDirty: true, shouldValidate: true })

    event.target.value = ''
  }

  function toggleSport(sportId: number) {
    const updated = selectedSportIds.includes(sportId)
      ? selectedSportIds.filter((id) => id !== sportId)
      : [...selectedSportIds, sportId]

    // Filtrar valores nulos
    const filtered = updated.filter((id) => id != null)
    setValue('sportIds', filtered, { shouldDirty: true, shouldValidate: true })
  }

  function handleRemovePhoto() {
    setPhotoToDelete(true)
    setPhotoFile(null)
    setPhotoPreview('')
    setValue('photo', '', { shouldDirty: true, shouldValidate: true })
  }

  function handleRemoveDocument(docId: number | string) {
    setDocumentsToDelete((prev) => [...prev, docId])
    setDocuments((prev) => prev.filter((doc) => doc.id !== docId))
  }

  async function appendDocuments(formData: FormData) {
    let nextFileIndex = 0
    const docsMetadata = documents.map((doc) => {
      const normalizedValidUntil = doc.validUntil || undefined
      const parsedDocId = Number(doc.id)
      const fileIndex = doc.file ? nextFileIndex++ : undefined

      return {
        id: Number.isNaN(parsedDocId) ? undefined : parsedDocId,
        type: doc.type || 'outro',
        title: doc.title || 'Documento',
        description: doc.description || undefined,
        issuedAt: doc.issuedAt || undefined,
        validUntil: normalizedValidUntil,
        expiresAt: normalizedValidUntil,
        fileIndex,
      }
    })

    formData.append('documents', JSON.stringify(docsMetadata))

    for (const doc of documents) {
      if (!doc.file) continue

      const fileToUpload = doc.file.type.startsWith('image/')
        ? await compressImageForUpload(doc.file, {
            maxWidth: 1400,
            maxHeight: 1400,
            maxSizeMB: 0.75,
            quality: 0.82,
          })
        : doc.file

      formData.append('files', fileToUpload, fileToUpload.name)
    }
  }

  async function submitForm(values: AthleteFormSchema) {
    if (pending) return

    setFormError(null)

    const parsedAge = values.age.trim() ? Number(values.age) : null
    const normalizedBirthDate =
      values.birthDate || (parsedAge !== null ? getBirthDateFromAge(parsedAge) : '')

    try {
      const formData = new FormData()

      // Helper para verificar se um valor mudou
      const hasChanged = (current: unknown, initial: unknown) => {
        if (Array.isArray(current) && Array.isArray(initial)) {
          return JSON.stringify(current.sort()) !== JSON.stringify(initial.sort())
        }
        return current !== initial
      }

      // Adicionar apenas campos que mudaram (modo edit)
      if (mode === 'edit') {
        if (hasChanged(values.name.trim(), initialData?.name)) {
          formData.append('name', values.name.trim())
        }
        if (hasChanged(normalizedBirthDate, initialData?.birthDate)) {
          if (normalizedBirthDate) formData.append('birthDate', normalizedBirthDate)
        }
        if (hasChanged(parsedAge, initialData?.age)) {
          if (parsedAge !== null) formData.append('age', String(parsedAge))
        }
        if (hasChanged(values.gender, initialData?.gender)) {
          if (values.gender) formData.append('gender', values.gender)
        }
        if (hasChanged(values.height, initialData?.height?.toString())) {
          if (values.height) formData.append('height', values.height)
        }
        if (hasChanged(values.weight, initialData?.weight?.toString())) {
          if (values.weight) formData.append('weight', values.weight)
        }
        if (hasChanged(values.notes.trim(), initialData?.notes)) {
          if (values.notes.trim()) formData.append('notes', values.notes.trim())
        }
        if (photoToDelete) {
          formData.append('photoToDelete', 'true')
        }
        if (hasChanged(!photoToDelete && values.photo.trim(), initialData?.photo)) {
          if (values.photo.trim() && !photoToDelete) formData.append('photo', values.photo.trim())
        }
        if (hasChanged(values.sportIds, initialData?.sportIds)) {
          const uniqueSportIds = Array.from(new Set(values.sportIds.filter((id) => id != null)))
          uniqueSportIds.forEach((sportId) => {
            formData.append('sportIds[]', String(sportId))
          })
        }
        if (documentsToDelete.length > 0) {
          formData.append('documentsToDelete', JSON.stringify(documentsToDelete))
        }
      } else {
        // Modo create - adicionar tudo
        formData.append('name', values.name.trim())
        if (normalizedBirthDate) formData.append('birthDate', normalizedBirthDate)
        if (parsedAge !== null) formData.append('age', String(parsedAge))
        if (values.gender) formData.append('gender', values.gender)
        if (values.height) formData.append('height', values.height)
        if (values.weight) formData.append('weight', values.weight)
        if (values.notes.trim()) formData.append('notes', values.notes.trim())
        if (values.photo.trim()) formData.append('photo', values.photo.trim())

        const uniqueSportIds = Array.from(new Set(values.sportIds.filter((id) => id != null)))
        uniqueSportIds.forEach((sportId) => {
          formData.append('sportIds[]', String(sportId))
        })
      }

      if (photoFile) {
        const compressedPhoto = await compressImageForUpload(photoFile, {
          maxWidth: 1100,
          maxHeight: 1100,
          maxSizeMB: 0.45,
          quality: 0.84,
        })
        formData.append('photoFile', compressedPhoto, compressedPhoto.name)
      }

      await appendDocuments(formData)
      await onSubmit(formData)
    } catch (error) {
      console.error('Erro ao salvar atleta:', error)
      setFormError(error instanceof Error ? error.message : 'Nao foi possivel salvar o atleta.')
    }
  }

  function handleInvalidSubmit() {
    console.error('Form validation errors:', getValues(), errors)
    setFormError('Corrija os campos destacados antes de salvar.')
  }

  const nameField = register('name')
  const birthDateField = register('birthDate')
  const ageField = register('age')
  const heightField = register('height')
  const weightField = register('weight')
  const notesField = register('notes')
  // const photoField = register('photo')

  return (
    <form
      onSubmit={handleSubmit(submitForm, handleInvalidSubmit)}
      className="min-h-screen bg-gray-50 p-4  dark:bg-gray-900"
    >
      <div className="mb-3 flex items-center gap-2 will-change-transform">
        <Button
          type="button"
          size="icon"
          variant="ghost"
          onClick={onCancel}
          className="text-gray-900 dark:text-white"
          aria-label="Voltar"
        >
          <ArrowLeft
            className="h-5 w-5 shrink-0 text-gray-900 dark:text-white"
            strokeWidth={2.25}
          />
        </Button>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h1>
      </div>

      <Card>
        <CardContent>
          <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800/40">
            <div className="flex items-center gap-4">
              <Avatar
                src={toAssetUrl(photoPreview) || undefined}
                alt={nameValue}
                fallback={getInitials(nameValue)}
                className="h-20 w-20 border-2 border-white shadow"
              />
              <div className="flex-1 space-y-2">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full gap-2"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <ImagePlus size={16} />
                  {photoFile ? 'Trocar foto selecionada' : 'Selecionar foto'}
                </Button>
                {mode === 'edit' && (photoFile || photoPreview) && (
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950"
                    onClick={handleRemovePhoto}
                  >
                    Remover foto
                  </Button>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoFileChange}
                />
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  A imagem e comprimida automaticamente antes do envio.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Nome *</label>
            <input
              {...nameField}
              className={`w-full rounded-lg border bg-white px-3 py-2 text-sm dark:bg-gray-800 ${
                errors.name
                  ? 'border-red-500 dark:border-red-500'
                  : 'border-gray-300 dark:border-gray-700'
              }`}
            />
            {errors.name?.message && <p className="text-xs text-red-500">{errors.name.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Data de nascimento
              </label>
              <input
                type="date"
                {...birthDateField}
                onChange={(event) => {
                  birthDateField.onChange(event)
                  handleBirthDateChange(event.target.value)
                }}
                className={`w-full rounded-lg border bg-white px-3 py-2 text-sm dark:bg-gray-800 ${
                  errors.birthDate
                    ? 'border-red-500 dark:border-red-500'
                    : 'border-gray-300 dark:border-gray-700'
                }`}
              />
              {errors.birthDate?.message && (
                <p className="text-xs text-red-500">{errors.birthDate.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Idade</label>
              <input
                type="number"
                inputMode="numeric"
                min={5}
                max={120}
                {...ageField}
                onChange={(event) => {
                  const value = event.target.value
                  if (value && !/^\d{0,3}$/.test(value)) return
                  handleAgeChange(value)
                }}
                className={`w-full rounded-lg border bg-white px-3 py-2 text-sm dark:bg-gray-800 ${
                  errors.age
                    ? 'border-red-500 dark:border-red-500'
                    : 'border-gray-300 dark:border-gray-700'
                }`}
                placeholder="Ex: 15"
              />
              {errors.age?.message && <p className="text-xs text-red-500">{errors.age.message}</p>}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Genero</label>
            <select
              {...register('gender')}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
            >
              <option value="">Selecionar</option>
              <option value="male">Masculino</option>
              <option value="female">Feminino</option>
              <option value="other">Outro</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Altura (cm)
              </label>
              <input
                type="number"
                {...heightField}
                className={`w-full rounded-lg border bg-white px-3 py-2 text-sm dark:bg-gray-800 ${
                  errors.height
                    ? 'border-red-500 dark:border-red-500'
                    : 'border-gray-300 dark:border-gray-700'
                }`}
              />
              {errors.height?.message && (
                <p className="text-xs text-red-500">{errors.height.message}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Peso (kg)
              </label>
              <input
                type="number"
                {...weightField}
                className={`w-full rounded-lg border bg-white px-3 py-2 text-sm dark:bg-gray-800 ${
                  errors.weight
                    ? 'border-red-500 dark:border-red-500'
                    : 'border-gray-300 dark:border-gray-700'
                }`}
              />
              {errors.weight?.message && (
                <p className="text-xs text-red-500">{errors.weight.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Esportes{requireSportSelection ? ' *' : ''}
            </label>
            {sports.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {sports.map((sport) => {
                  const isSelected = selectedSportIds.includes(sport.id)

                  return (
                    <button
                      key={sport.id}
                      type="button"
                      onClick={() => toggleSport(sport.id)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        isSelected
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-gray-300 bg-white text-gray-700 hover:border-blue-500 hover:text-blue-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                      }`}
                    >
                      {sport.name}
                    </button>
                  )
                })}
              </div>
            ) : (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Nenhum esporte disponivel para selecao.
              </p>
            )}
            {requireSportSelection && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Selecione pelo menos um esporte.
              </p>
            )}
            {errors.sportIds?.message && (
              <p className="text-xs text-red-500">{errors.sportIds.message}</p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Observacoes
            </label>
            <textarea
              {...notesField}
              className={`min-h-24 w-full rounded-lg border bg-white px-3 py-2 text-sm dark:bg-gray-800 ${
                errors.notes
                  ? 'border-red-500 dark:border-red-500'
                  : 'border-gray-300 dark:border-gray-700'
              }`}
            />
            {errors.notes?.message && (
              <p className="text-xs text-red-500">{errors.notes.message}</p>
            )}
          </div>

          <div className="pt-2">
            <AthleteDocumentSection
              documents={documents}
              onChange={setDocuments}
              onRemoveDocument={handleRemoveDocument}
            />
          </div>
          {formError && (
            <div className="mb-2">
              <p className="text-sm text-red-600 dark:text-red-400">{formError}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="sticky bottom-0 border-t border-gray-200 bg-white px-4 py-4 will-change-transform dark:border-gray-800 dark:bg-gray-950">
        <Button type="submit" disabled={!canSubmit || isBusy || !isDirty} className="w-full gap-2">
          {isBusy ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
