import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { HufiecResponse, TroopRequest, TroopResponse } from '../../shared/api/types'
import { useApi } from '../../shared/auth/useApi'

export const troopKeys = {
  list: () => ['troops', 'list'],
  hufce: () => ['hufce', 'list'],
}

export function useTroops() {
  const api = useApi()
  return useQuery({
    queryKey: troopKeys.list(),
    queryFn: () => api<TroopResponse[]>('/api/troops'),
  })
}

export function useHufce() {
  const api = useApi()
  return useQuery({
    queryKey: troopKeys.hufce(),
    queryFn: () => api<HufiecResponse[]>('/api/hufce'),
  })
}

export function useCreateTroop() {
  const api = useApi()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: TroopRequest) => api<TroopResponse>('/api/troops', { method: 'POST', body: request }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: troopKeys.list() }),
  })
}
