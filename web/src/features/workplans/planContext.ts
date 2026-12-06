import { useOutletContext } from 'react-router'
import type { PlanCapabilities } from '../../shared/access/planAccess'
import type { WorkPlanResponse } from '../../shared/api/types'

export type PlanContext = {
  plan: WorkPlanResponse
  capabilities: PlanCapabilities
}

// tabs read the plan that the layout already loaded
export function usePlanContext() {
  return useOutletContext<PlanContext>()
}
