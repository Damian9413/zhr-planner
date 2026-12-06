import { useQueries, useQuery } from '@tanstack/react-query'
import type { WorkPlanResponse, WorkPlanSummaryResponse } from '../../shared/api/types'
import { useApi } from '../../shared/auth/useApi'

export const workPlanKeys = {
  all: () => ['workplans'],
  list: () => ['workplans', 'list'],
  summary: (id: number) => ['workplans', id, 'summary'],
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
