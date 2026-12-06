import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import type {
  ActivityResponse,
  CreateWorkPlanRequest,
  UpdateWorkPlanRequest,
  WorkPlanResponse,
  WorkPlanSummaryResponse,
} from '../../shared/api/types'
import { useApi } from '../../shared/auth/useApi'

export type StatusAction = 'submit' | 'request-changes' | 'approve'

export const workPlanKeys = {
  all: () => ['workplans'],
  list: () => ['workplans', 'list'],
  plan: (id: number) => ['workplans', id],
  detail: (id: number) => ['workplans', id, 'detail'],
  summary: (id: number) => ['workplans', id, 'summary'],
  activities: (id: number) => ['workplans', id, 'activities'],
  goals: (id: number) => ['workplans', id, 'goals'],
  coverage: (id: number) => ['workplans', id, 'coverage'],
  patrols: (id: number) => ['workplans', id, 'patrols'],
  staff: (id: number) => ['workplans', id, 'staff'],
  materials: (id: number) => ['workplans', id, 'materials'],
  tasks: (id: number) => ['workplans', id, 'tasks'],
  activityGoals: (id: number, activityId: number) => ['workplans', id, 'activities', activityId, 'goals'],
  attachments: (id: number, activityId: number) => ['workplans', id, 'activities', activityId, 'attachments'],
}

export function useWorkPlanSummary(id: number) {
  const api = useApi()
  return useQuery({
    queryKey: workPlanKeys.summary(id),
    queryFn: () => api<WorkPlanSummaryResponse>(`/api/workplans/${id}/summary`),
  })
}

export function useWorkPlan(id: number, enabled = true) {
  const api = useApi()
  return useQuery({
    queryKey: workPlanKeys.detail(id),
    queryFn: () => api<WorkPlanResponse>(`/api/workplans/${id}`),
    enabled: enabled && Number.isInteger(id),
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

// a plan change can touch the list, the detail, the summary and the reviews
function useRefreshPlans() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: workPlanKeys.all() })
}

export function useCreatePlan() {
  const api = useApi()
  const refresh = useRefreshPlans()
  return useMutation({
    mutationFn: (request: CreateWorkPlanRequest) => api<WorkPlanResponse>('/api/workplans', { method: 'POST', body: request }),
    onSuccess: refresh,
  })
}

export function useUpdatePlan(id: number) {
  const api = useApi()
  const refresh = useRefreshPlans()
  return useMutation({
    mutationFn: (request: UpdateWorkPlanRequest) => api<WorkPlanResponse>(`/api/workplans/${id}`, { method: 'PUT', body: request }),
    onSuccess: refresh,
  })
}

// the id comes with the call, so the plan list and the plan panel share one hook
export function useDeletePlan() {
  const api = useApi()
  const refresh = useRefreshPlans()
  return useMutation({
    mutationFn: (id: number) => api<void>(`/api/workplans/${id}`, { method: 'DELETE' }),
    onSuccess: refresh,
  })
}

export function useChangeStatus(id: number) {
  const api = useApi()
  const refresh = useRefreshPlans()
  return useMutation({
    mutationFn: ({ action, reviewComment }: { action: StatusAction; reviewComment?: string }) =>
      api<WorkPlanResponse>(`/api/workplans/${id}/${action}`, {
        method: 'POST',
        body: action === 'request-changes' ? { reviewComment: reviewComment?.trim() || null } : undefined,
      }),
    onSuccess: refresh,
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
