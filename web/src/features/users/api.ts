import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { CreateUserRequest, UserResponse } from '../../shared/api/types'
import { useApi } from '../../shared/auth/useApi'
import { accountKeys } from '../account/api'

export const userKeys = {
  all: () => ['users'],
  list: () => ['users', 'list'],
}

// every change can touch my own account too, so the header name is refreshed
function useRefreshUsers() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: userKeys.all() }),
      queryClient.invalidateQueries({ queryKey: accountKeys.me() }),
    ])
}

export function useUsers() {
  const api = useApi()
  return useQuery({
    queryKey: userKeys.list(),
    queryFn: () => api<UserResponse[]>('/api/users'),
  })
}

// a new account sends email and password, an edit sends only the rest
export function useSaveUser(userId?: number) {
  const api = useApi()
  const refresh = useRefreshUsers()
  return useMutation({
    mutationFn: ({ email, password, ...change }: CreateUserRequest) =>
      userId === undefined
        ? api<UserResponse>('/api/users', { method: 'POST', body: { email, password, ...change } })
        : api<UserResponse>(`/api/users/${userId}`, { method: 'PUT', body: change }),
    onSuccess: refresh,
  })
}

export function useSetUserActive() {
  const api = useApi()
  const refresh = useRefreshUsers()
  return useMutation({
    mutationFn: ({ userId, isActive }: { userId: number; isActive: boolean }) =>
      api<UserResponse>(`/api/users/${userId}/active`, { method: 'PATCH', body: { isActive } }),
    onSuccess: refresh,
  })
}

export function useDeleteUser() {
  const api = useApi()
  const refresh = useRefreshUsers()
  return useMutation({
    mutationFn: (userId: number) => api<void>(`/api/users/${userId}`, { method: 'DELETE' }),
    onSuccess: refresh,
  })
}
