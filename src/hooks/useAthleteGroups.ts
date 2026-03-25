import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { athleteGroupsApi } from '@/lib/api/athlete-groups'
import type { CreateAthleteGroupRequest, UpdateAthleteGroupRequest } from '@/types/api'

export function useAthleteGroups() {
  return useQuery({
    queryKey: ['athlete-groups'],
    queryFn: () => athleteGroupsApi.getAll(),
  })
}

export function useAthleteGroup(id: number) {
  return useQuery({
    queryKey: ['athlete-groups', id],
    queryFn: () => athleteGroupsApi.getById(id),
    enabled: !!id,
  })
}

export function useCreateAthleteGroup() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateAthleteGroupRequest) => athleteGroupsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['athlete-groups'] })
    },
  })
}

export function useUpdateAthleteGroup() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateAthleteGroupRequest }) =>
      athleteGroupsApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['athlete-groups', variables.id] })
      queryClient.invalidateQueries({ queryKey: ['athlete-groups'] })
    },
  })
}

export function useDeleteAthleteGroup() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => athleteGroupsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['athlete-groups'] })
    },
  })
}
