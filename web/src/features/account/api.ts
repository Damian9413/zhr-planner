import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ChangePasswordRequest, UpdateProfileRequest, UserResponse } from '../../shared/api/types'
import { useApi } from '../../shared/auth/useApi'

export const accountKeys = {
  me: () => ['account', 'me'],
}

export function useMe() {
  const api = useApi()
  return useQuery({
    queryKey: accountKeys.me(),
    queryFn: () => api<UserResponse>('/api/auth/me'),
  })
}

export function useUpdateProfile() {
  const api = useApi()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: UpdateProfileRequest) => api<UserResponse>('/api/auth/me', { method: 'PUT', body: request }),
    onSuccess: (me) => queryClient.setQueryData(accountKeys.me(), me),
  })
}

export function useChangePassword() {
  const api = useApi()
  return useMutation({
    mutationFn: (request: ChangePasswordRequest) => api<void>('/api/auth/change-password', { method: 'POST', body: request }),
  })
}
