import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { trainingsApi, type CreateTrainingRequest, type UpdateTrainingRequest } from '@/lib/api'

export function useTrainings() {
  return useQuery({
    queryKey: ['trainings'],
    queryFn: () => trainingsApi.getAll(),
  })
}

export function useTraining(id: number) {
  return useQuery({
    queryKey: ['trainings', id],
    queryFn: () => trainingsApi.getById(id),
    enabled: !!id,
  })
}

export function useCreateTraining() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateTrainingRequest) => trainingsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trainings'] })
    },
  })
}

export function useUpdateTraining() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateTrainingRequest }) =>
      trainingsApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['trainings', variables.id] })
      queryClient.invalidateQueries({ queryKey: ['trainings'] })
    },
  })
}

export function useDeleteTraining() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => trainingsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trainings'] })
    },
  })
}
