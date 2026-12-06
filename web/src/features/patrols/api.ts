import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { PatrolRequest, PatrolResponse } from '../../shared/api/types'
import { useApi } from '../../shared/auth/useApi'
import { workPlanKeys } from '../workplans/api'

// patrols change the head count in the summary
function useRefreshPlan(planId: number) {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: workPlanKeys.plan(planId) })
}

export function usePatrols(planId: number) {
  const api = useApi()
  return useQuery({
    queryKey: workPlanKeys.patrols(planId),
    queryFn: () => api<PatrolResponse[]>(`/api/workplans/${planId}/patrols`),
  })
}

export function useSavePatrol(planId: number, patrolId?: number) {
  const api = useApi()
  const refresh = useRefreshPlan(planId)
  return useMutation({
    mutationFn: (request: PatrolRequest) =>
      patrolId === undefined
        ? api<PatrolResponse>(`/api/workplans/${planId}/patrols`, { method: 'POST', body: request })
        : api<PatrolResponse>(`/api/workplans/${planId}/patrols/${patrolId}`, { method: 'PUT', body: request }),
    onSuccess: refresh,
  })
}

export function useDeletePatrol(planId: number) {
  const api = useApi()
  const refresh = useRefreshPlan(planId)
  return useMutation({
    mutationFn: (patrolId: number) => api<void>(`/api/workplans/${planId}/patrols/${patrolId}`, { method: 'DELETE' }),
    onSuccess: refresh,
  })
}
