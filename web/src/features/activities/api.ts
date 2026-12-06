import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { ActivityRequest, ActivityResponse } from '../../shared/api/types'
import { useApi } from '../../shared/auth/useApi'
import { workPlanKeys } from '../workplans/api'

// an activity change moves the grid, the summary and notes of a deleted activity
function useRefreshActivities(planId: number) {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: workPlanKeys.plan(planId) })
}

export function useSaveActivity(planId: number, activityId?: number) {
  const api = useApi()
  const refresh = useRefreshActivities(planId)
  return useMutation({
    mutationFn: (request: ActivityRequest) =>
      activityId === undefined
        ? api<ActivityResponse>(`/api/workplans/${planId}/activities`, { method: 'POST', body: request })
        : api<ActivityResponse>(`/api/workplans/${planId}/activities/${activityId}`, { method: 'PUT', body: request }),
    onSuccess: refresh,
  })
}

export function useDeleteActivity(planId: number, activityId: number) {
  const api = useApi()
  const refresh = useRefreshActivities(planId)
  return useMutation({
    mutationFn: () => api<void>(`/api/workplans/${planId}/activities/${activityId}`, { method: 'DELETE' }),
    onSuccess: refresh,
  })
}
