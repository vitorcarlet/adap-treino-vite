import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  athletesApi,
  type CreateAthleteRequest,
  type UpdateAthleteRequest,
} from '@/lib/api'
import type { GetAthletesParams } from '@/lib/api/athletes'
import {
  loadAthleteDetailCache,
  loadAthletesListCache,
  mergeAthletePatch,
  saveAthleteDetailCache,
  saveAthletesListCache,
} from '@/lib/offline/athletesOfflineCache'
import { enqueueAthletePendingOp } from '@/lib/offline/enqueueAthleteOp'
import { formDataToUpdateAthleteRequest } from '@/lib/offline/formDataToUpdateAthlete'
import { OFFLINE_NO_CACHE_CODE } from '@/lib/offline/offlineCacheErrors'

/**
 * Lista de atletas — persiste cache local para uso offline.
 */
export function useAthletes(filters?: GetAthletesParams) {
  return useQuery({
    queryKey: ['athletes', filters],
    queryFn: async () => {
      if (typeof navigator !== 'undefined' && navigator.onLine) {
        try {
          const data = await athletesApi.getAll(filters)
          await saveAthletesListCache(filters, data)
          return data
        } catch (e) {
          const cached = await loadAthletesListCache(filters)
          if (cached?.length) return cached
          throw e
        }
      }
      const cached = await loadAthletesListCache(filters)
      if (!cached?.length) {
        throw new Error(OFFLINE_NO_CACHE_CODE)
      }
      return cached
    },
  })
}

/**
 * Detalhe do atleta — cache local para offline.
 */
export function useAthlete(id: number) {
  return useQuery({
    queryKey: ['athletes', id],
    queryFn: async () => {
      if (typeof navigator !== 'undefined' && navigator.onLine) {
        try {
          const data = await athletesApi.getById(id)
          await saveAthleteDetailCache(data)
          return data
        } catch (e) {
          const cached = await loadAthleteDetailCache(id)
          if (cached) return cached
          throw e
        }
      }
      const cached = await loadAthleteDetailCache(id)
      if (!cached) {
        throw new Error(OFFLINE_NO_CACHE_CODE)
      }
      return cached
    },
    enabled: !!id,
  })
}

/**
 * Criar atleta — requer conexão (FormData / fotos).
 */
export function useCreateAthlete() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateAthleteRequest | FormData) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        throw new Error('Criar atleta requer internet (envio de dados e ficheiros).')
      }
      return athletesApi.create(data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['athletes'] })
    },
  })
}

/**
 * Atualizar atleta — fila offline para JSON; FormData sem ficheiros converte para JSON.
 */
export function useUpdateAthlete() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number
      data: UpdateAthleteRequest | FormData
    }) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        if (data instanceof FormData) {
          const conv = formDataToUpdateAthleteRequest(data)
          if (!conv.ok) {
            if (conv.reason === 'has_file_upload') {
              throw new Error('Enviar fotos ou documentos requer conexão com a internet.')
            }
            throw new Error('Nada para guardar.')
          }
          await enqueueAthletePendingOp({
            kind: 'athlete_update',
            athleteId: id,
            data: conv.data,
          })
          const prev = await loadAthleteDetailCache(id)
          if (!prev) throw new Error('Abra o atleta com internet uma vez para usar offline.')
          const merged = mergeAthletePatch(prev, conv.data)
          await saveAthleteDetailCache(merged)
          return merged
        }
        await enqueueAthletePendingOp({ kind: 'athlete_update', athleteId: id, data })
        const prev = await loadAthleteDetailCache(id)
        if (!prev) throw new Error('Abra o atleta com internet uma vez para usar offline.')
        const merged = mergeAthletePatch(prev, data)
        await saveAthleteDetailCache(merged)
        return merged
      }
      const result = await athletesApi.update(id, data)
      await saveAthleteDetailCache(result)
      return result
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['athletes', variables.id] })
      queryClient.invalidateQueries({ queryKey: ['athletes'] })
    },
  })
}

export function useDeleteAthlete() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        throw new Error('Eliminar atleta requer internet.')
      }
      return athletesApi.delete(id)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['athletes'] })
    },
  })
}
