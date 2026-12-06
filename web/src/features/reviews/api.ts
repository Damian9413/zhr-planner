import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ReviewNoteResponse, ReviewRoundResponse } from '../../shared/api/types'
import { useApi } from '../../shared/auth/useApi'
import type { NoteTarget } from './notes'

export const reviewKeys = {
  list: (planId: number) => ['workplans', planId, 'reviews'],
}

export function useReviews(planId: number) {
  const api = useApi()
  return useQuery({
    queryKey: reviewKeys.list(planId),
    queryFn: () => api<ReviewRoundResponse[]>(`/api/workplans/${planId}/reviews`),
  })
}

// an activity note has its own route, a cell or plan note shares one
export function useAddNote(planId: number) {
  const api = useApi()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ target, text }: { target: NoteTarget; text: string }) => {
      if (target.kind === 'activity') {
        return api<ReviewNoteResponse>(`/api/workplans/${planId}/activities/${target.activityId}/notes`, {
          method: 'POST',
          body: { text },
        })
      }
      const cell = target.kind === 'cell' ? { date: target.date, block: target.block } : {}
      return api<ReviewNoteResponse>(`/api/workplans/${planId}/notes`, { method: 'POST', body: { text, ...cell } })
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: reviewKeys.list(planId) }),
  })
}

export function useAddressNote(planId: number) {
  const api = useApi()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ noteId, addressedNote }: { noteId: number; addressedNote: string }) =>
      api<ReviewNoteResponse>(`/api/workplans/${planId}/notes/${noteId}/addressed`, {
        method: 'PATCH',
        body: { addressedNote: addressedNote.trim() === '' ? null : addressedNote },
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: reviewKeys.list(planId) }),
  })
}
