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

function useRefreshReviews(planId: number) {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: reviewKeys.list(planId) })
}

// the note stays open, an empty text removes the answer
export function useReplyNote(planId: number) {
  const api = useApi()
  const refresh = useRefreshReviews(planId)
  return useMutation({
    mutationFn: ({ noteId, reply }: { noteId: number; reply: string }) =>
      api<ReviewNoteResponse>(`/api/workplans/${planId}/notes/${noteId}/reply`, {
        method: 'PUT',
        body: { reply: reply.trim() === '' ? null : reply },
      }),
    onSuccess: refresh,
  })
}

// closing needs no text, the answer written before stays
export function useAddressNote(planId: number) {
  const api = useApi()
  const refresh = useRefreshReviews(planId)
  return useMutation({
    mutationFn: (noteId: number) => api<ReviewNoteResponse>(`/api/workplans/${planId}/notes/${noteId}/addressed`, { method: 'PATCH' }),
    onSuccess: refresh,
  })
}
