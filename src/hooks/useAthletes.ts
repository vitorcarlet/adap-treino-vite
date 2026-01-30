import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { athletesApi, type CreateAthleteRequest, type UpdateAthleteRequest } from '@/lib/api'
import type { GetAthletesParams } from '@/lib/api/athletes'

/**
 * Hook para buscar lista de atletas com filtros
 */
export function useAthletes(filters?: GetAthletesParams) {
  return useQuery({
    queryKey: ['athletes', filters],
    queryFn: () => athletesApi.getAll(filters),
  })
}

/**
 * Hook para buscar um atleta específico por ID
 */
export function useAthlete(id: number) {
  return useQuery({
    queryKey: ['athletes', id],
    queryFn: () => athletesApi.getById(id),
    enabled: !!id,
  })
}

/**
 * Hook para criar um novo atleta
 */
export function useCreateAthlete() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateAthleteRequest) => athletesApi.create(data),
    onSuccess: () => {
      // Invalidar cache de atletas para refetch automático
      queryClient.invalidateQueries({ queryKey: ['athletes'] })
    },
  })
}

/**
 * Hook para atualizar um atleta existente
 */
export function useUpdateAthlete() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateAthleteRequest }) =>
      athletesApi.update(id, data),
    onSuccess: (_, variables) => {
      // Invalidar cache do atleta específico e da lista
      queryClient.invalidateQueries({ queryKey: ['athletes', variables.id] })
      queryClient.invalidateQueries({ queryKey: ['athletes'] })
    },
  })
}

/**
 * Hook para deletar um atleta
 */
export function useDeleteAthlete() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => athletesApi.delete(id),
    onSuccess: () => {
      // Invalidar cache de atletas
      queryClient.invalidateQueries({ queryKey: ['athletes'] })
    },
  })
}
