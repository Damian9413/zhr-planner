import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { StaffTaskRequest, StaffTaskResponse } from '../../shared/api/types'
import { useApi } from '../../shared/auth/useApi'
import { workPlanKeys } from '../workplans/api'

function tasksPath(planId: number) {
  return `/api/workplans/${planId}/tasks`
}

// one list for the staff tab and the activity panel, so a change shows in both
export function useTasks(planId: number) {
  const api = useApi()
  return useQuery({
    queryKey: workPlanKeys.tasks(planId),
    queryFn: () => api<StaffTaskResponse[]>(tasksPath(planId)),
  })
}

function useRefreshTasks(planId: number) {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: workPlanKeys.tasks(planId) })
}

export function useSaveTask(planId: number, taskId?: number) {
  const api = useApi()
  const refresh = useRefreshTasks(planId)
  return useMutation({
    mutationFn: (request: StaffTaskRequest) =>
      taskId === undefined
        ? api<StaffTaskResponse>(tasksPath(planId), { method: 'POST', body: request })
        : api<StaffTaskResponse>(`${tasksPath(planId)}/${taskId}`, { method: 'PUT', body: request }),
    onSuccess: refresh,
  })
}

// the box flips at once, a failed save puts the old list back, then the list comes from the api again
export function useToggleTask(planId: number) {
  const api = useApi()
  const queryClient = useQueryClient()
  const queryKey = workPlanKeys.tasks(planId)
  return useMutation({
    mutationFn: ({ taskId, isDone }: { taskId: number; isDone: boolean }) =>
      api<StaffTaskResponse>(`${tasksPath(planId)}/${taskId}/done`, { method: 'PATCH', body: { isDone } }),
    onMutate: async ({ taskId, isDone }) => {
      await queryClient.cancelQueries({ queryKey })
      const before = queryClient.getQueryData<StaffTaskResponse[]>(queryKey)
      queryClient.setQueryData<StaffTaskResponse[]>(queryKey, (tasks) => tasks?.map((task) => (task.id === taskId ? { ...task, isDone } : task)))
      return { before }
    },
    onError: (_error, _variables, context) => queryClient.setQueryData(queryKey, context?.before),
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  })
}

export function useDeleteTask(planId: number) {
  const api = useApi()
  const refresh = useRefreshTasks(planId)
  return useMutation({
    mutationFn: (taskId: number) => api<void>(`${tasksPath(planId)}/${taskId}`, { method: 'DELETE' }),
    onSuccess: refresh,
  })
}
