import type { Gender } from '@/types/api'
import type { UpdateAthleteRequest } from '@/types/api'

export type FormDataToUpdateResult =
  | { ok: true; data: UpdateAthleteRequest }
  | { ok: false; reason: 'has_file_upload' | 'empty' }

/**
 * Converte FormData de edição de atleta em JSON para fila offline.
 * Upload de ficheiros não é suportado offline.
 */
export function formDataToUpdateAthleteRequest(formData: FormData): FormDataToUpdateResult {
  for (const [, v] of formData.entries()) {
    if (v instanceof File && v.size > 0) {
      return { ok: false, reason: 'has_file_upload' }
    }
  }

  const out: UpdateAthleteRequest = {}

  const name = formData.get('name')
  if (typeof name === 'string' && name.trim()) out.name = name.trim()

  const birthDate = formData.get('birthDate')
  if (typeof birthDate === 'string' && birthDate) out.birthDate = birthDate

  const age = formData.get('age')
  if (typeof age === 'string' && age.trim()) {
    const n = Number(age)
    if (!Number.isNaN(n)) out.age = n
  }

  const gender = formData.get('gender')
  if (gender === 'male' || gender === 'female' || gender === 'other') {
    out.gender = gender as Gender
  }

  const height = formData.get('height')
  if (typeof height === 'string' && height.trim()) {
    const n = Number(height)
    if (!Number.isNaN(n)) out.height = n
  }

  const weight = formData.get('weight')
  if (typeof weight === 'string' && weight.trim()) {
    const n = Number(weight)
    if (!Number.isNaN(n)) out.weight = n
  }

  const notes = formData.get('notes')
  if (typeof notes === 'string' && notes.trim()) out.notes = notes.trim()

  const photo = formData.get('photo')
  if (typeof photo === 'string' && photo.trim()) out.photo = photo.trim()

  const photoToDelete = formData.get('photoToDelete')
  if (photoToDelete === 'true') {
    out.photo = null
  }

  const sportIds: number[] = []
  for (const [k, v] of formData.entries()) {
    if (k === 'sportIds[]' && typeof v === 'string') {
      const id = Number(v)
      if (!Number.isNaN(id)) sportIds.push(id)
    }
  }
  if (sportIds.length > 0) out.sportIds = sportIds

  if (Object.keys(out).length === 0) {
    return { ok: false, reason: 'empty' }
  }

  return { ok: true, data: out }
}
