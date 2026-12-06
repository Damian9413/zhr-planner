import { useQueries, useQuery } from '@tanstack/react-query'
import type { ActivityResponse, WorkPlanResponse, WorkPlanSummaryResponse } from '../../shared/api/types'
import { useApi } from '../../shared/auth/useApi'

export const workPlanKeys = {
  all: () => ['workplans'],
  list: () => ['workplans', 'list'],
  detail: (id: number) => ['workplans', id, 'detail'],
  summary: (id: number) => ['workplans', id, 'summary'],
  activities: (id: number) => ['workplans', id, 'activities'],
}

export function useWorkPlan(id: number) {
  const api = useApi()
  return useQuery({
    queryKey: workPlanKeys.detail(id),
    queryFn: () => api<WorkPlanResponse>(`/api/workplans/${id}`),
  })
}

export function useActivities(planId: number) {
  const api = useApi()
  return useQuery({
    queryKey: workPlanKeys.activities(planId),
    queryFn: () => api<ActivityResponse[]>(`/api/workplans/${planId}/activities`),
  })
}

export function useWorkPlans() {
  const api = useApi()
  return useQuery({
    queryKey: workPlanKeys.list(),
    queryFn: () => api<WorkPlanResponse[]>('/api/workplans'),
  })
}

// one summary per row gives activity count and coverage
export function useWorkPlanSummaries(ids: number[]) {
  const api = useApi()
  return useQueries({
    queries: ids.map((id) => ({
      queryKey: workPlanKeys.summary(id),
      queryFn: () => api<WorkPlanSummaryResponse>(`/api/workplans/${id}/summary`),
    })),
  })
}
