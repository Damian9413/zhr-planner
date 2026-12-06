import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { AttachmentResponse } from '../../shared/api/types'
import { saveBlob } from '../../shared/api/saveBlob'
import { useApi, useApiBlob } from '../../shared/auth/useApi'
import { workPlanKeys } from '../workplans/api'

function attachmentsPath(planId: number, activityId: number) {
  return `/api/workplans/${planId}/activities/${activityId}/attachments`
}

export function attachmentFilePath(planId: number, activityId: number, attachmentId: number) {
  return `${attachmentsPath(planId, activityId)}/${attachmentId}`
}

export function useAttachments(planId: number, activityId: number) {
  const api = useApi()
  return useQuery({
    queryKey: workPlanKeys.attachments(planId, activityId),
    queryFn: () => api<AttachmentResponse[]>(attachmentsPath(planId, activityId)),
  })
}

function useRefreshAttachments(planId: number, activityId: number) {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: workPlanKeys.attachments(planId, activityId) })
}

export function useUploadAttachment(planId: number, activityId: number) {
  const api = useApi()
  const refresh = useRefreshAttachments(planId, activityId)
  return useMutation({
    mutationFn: (file: File) => {
      const form = new FormData()
      form.append('file', file)
      return api<AttachmentResponse>(attachmentsPath(planId, activityId), { method: 'POST', body: form })
    },
    onSuccess: refresh,
  })
}

export function useDeleteAttachment(planId: number, activityId: number) {
  const api = useApi()
  const refresh = useRefreshAttachments(planId, activityId)
  return useMutation({
    mutationFn: (attachmentId: number) => api<void>(`${attachmentsPath(planId, activityId)}/${attachmentId}`, { method: 'DELETE' }),
    onSuccess: refresh,
  })
}

// the file comes with the token as a blob, then the browser saves it under its name
export function useDownloadAttachment(planId: number, activityId: number) {
  const download = useApiBlob()
  return useMutation({
    mutationFn: async (attachment: AttachmentResponse) => {
      saveBlob(await download(attachmentFilePath(planId, activityId, attachment.id)), attachment.fileName)
    },
  })
}
