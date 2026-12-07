import { useQuery } from '@tanstack/react-query'
import type { WorkPlanVersionContentResponse, WorkPlanVersionResponse } from '../../shared/api/types'
import { useApi } from '../../shared/auth/useApi'
import { workPlanKeys } from '../workplans/api'

export type VersionRef = number | 'current'

// under the plan key, so a status change that refreshes the plan refreshes versions too
export const versionKeys = {
  list: (planId: number) => [...workPlanKeys.plan(planId), 'versions'],
  one: (planId: number, version: VersionRef) => [...workPlanKeys.plan(planId), 'versions', version],
}

export function useVersions(planId: number) {
  const api = useApi()
  return useQuery({
    queryKey: versionKeys.list(planId),
    queryFn: () => api<WorkPlanVersionResponse[]>(`/api/workplans/${planId}/versions`),
  })
}

export function useVersion(planId: number, version: VersionRef) {
  const api = useApi()
  return useQuery({
    queryKey: versionKeys.one(planId, version),
    queryFn: () => api<WorkPlanVersionContentResponse>(`/api/workplans/${planId}/versions/${version}`),
    enabled: version === 'current' || Number.isInteger(version),
  })
}
