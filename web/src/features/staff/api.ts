import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { StaffMemberRequest, StaffMemberResponse } from '../../shared/api/types'
import { useApi } from '../../shared/auth/useApi'
import { workPlanKeys } from '../workplans/api'

// a removed person also clears it from activities, so the whole plan refreshes
function useRefreshPlan(planId: number) {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: workPlanKeys.plan(planId) })
}

export function useStaff(planId: number) {
  const api = useApi()
  return useQuery({
    queryKey: workPlanKeys.staff(planId),
    queryFn: () => api<StaffMemberResponse[]>(`/api/workplans/${planId}/staff`),
  })
}

export function useSaveStaff(planId: number, staffId?: number) {
  const api = useApi()
  const refresh = useRefreshPlan(planId)
  return useMutation({
    mutationFn: (request: StaffMemberRequest) =>
      staffId === undefined
        ? api<StaffMemberResponse>(`/api/workplans/${planId}/staff`, { method: 'POST', body: request })
        : api<StaffMemberResponse>(`/api/workplans/${planId}/staff/${staffId}`, { method: 'PUT', body: request }),
    onSuccess: refresh,
  })
}

export function useDeleteStaff(planId: number) {
  const api = useApi()
  const refresh = useRefreshPlan(planId)
  return useMutation({
    mutationFn: (staffId: number) => api<void>(`/api/workplans/${planId}/staff/${staffId}`, { method: 'DELETE' }),
    onSuccess: refresh,
  })
}
