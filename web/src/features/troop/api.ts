import { useQuery } from '@tanstack/react-query'
import type { TroopResponse } from '../../shared/api/types'
import { useApi } from '../../shared/auth/useApi'

export const troopKeys = {
  list: () => ['troops', 'list'],
}

export function useTroops() {
  const api = useApi()
  return useQuery({
    queryKey: troopKeys.list(),
    queryFn: () => api<TroopResponse[]>('/api/troops'),
  })
}
