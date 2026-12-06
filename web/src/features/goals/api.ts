import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ActivityGoalListItem, GoalCoverageResponse, GoalRequest, GoalResponse } from '../../shared/api/types'
import { useApi } from '../../shared/auth/useApi'
import { workPlanKeys } from '../workplans/api'

// a goal or a weight change moves coverage, the summary and activity links
function useRefreshPlan(planId: number) {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: workPlanKeys.plan(planId) })
}

export function useGoals(planId: number) {
  const api = useApi()
  return useQuery({
    queryKey: workPlanKeys.goals(planId),
    queryFn: () => api<GoalResponse[]>(`/api/workplans/${planId}/goals`),
  })
}

export function useCoverage(planId: number, enabled = true) {
  const api = useApi()
  return useQuery({
    queryKey: workPlanKeys.coverage(planId),
    queryFn: () => api<GoalCoverageResponse[]>(`/api/workplans/${planId}/goal-coverage`),
    enabled,
  })
}

export function useSaveGoal(planId: number, goalId?: number) {
  const api = useApi()
  const refresh = useRefreshPlan(planId)
  return useMutation({
    mutationFn: (request: GoalRequest) =>
      goalId === undefined
        ? api<GoalResponse>(`/api/workplans/${planId}/goals`, { method: 'POST', body: request })
        : api<GoalResponse>(`/api/workplans/${planId}/goals/${goalId}`, { method: 'PUT', body: request }),
    onSuccess: refresh,
  })
}

export function useDeleteGoal(planId: number) {
  const api = useApi()
  const refresh = useRefreshPlan(planId)
  return useMutation({
    mutationFn: (goalId: number) => api<void>(`/api/workplans/${planId}/goals/${goalId}`, { method: 'DELETE' }),
    onSuccess: refresh,
  })
}

export function useActivityGoals(planId: number, activityId: number) {
  const api = useApi()
  return useQuery({
    queryKey: workPlanKeys.activityGoals(planId, activityId),
    queryFn: () => api<ActivityGoalListItem[]>(`/api/workplans/${planId}/activities/${activityId}/goals`),
  })
}

export function useLinkGoal(planId: number, activityId: number) {
  const api = useApi()
  const refresh = useRefreshPlan(planId)
  const base = `/api/workplans/${planId}/activities/${activityId}/goals`
  return {
    add: useMutation({
      mutationFn: ({ goalId, weight }: { goalId: number; weight: number }) =>
        api<void>(base, { method: 'POST', body: { goalId, weight } }),
      onSuccess: refresh,
    }),
    change: useMutation({
      mutationFn: ({ goalId, weight }: { goalId: number; weight: number }) =>
        api<void>(`${base}/${goalId}`, { method: 'PUT', body: { weight } }),
      onSuccess: refresh,
    }),
    remove: useMutation({
      mutationFn: (goalId: number) => api<void>(`${base}/${goalId}`, { method: 'DELETE' }),
      onSuccess: refresh,
    }),
  }
}
