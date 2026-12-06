import { useState, type ChangeEvent } from 'react'
import { formErrorText, serverFieldErrors } from '../../shared/api/formErrors'
import type { AttachmentResponse } from '../../shared/api/types'
import { formatFileSize } from '../../shared/format/labels'
import { Button } from '../../shared/ui/Button'
import { buttonClass } from '../../shared/ui/buttonClass'
import { ConfirmDialog } from '../../shared/ui/ConfirmDialog'
import { useAttachments, useDeleteAttachment, useDownloadAttachment, useUploadAttachment } from './api'
import { attachmentProblem, MAX_ATTACHMENT_MB } from './attachmentCheck'

type AttachmentListProps = {
  planId: number
  activityId: number
  canEdit: boolean
}

// pdf files of one activity, everyone with access can download them
export function AttachmentList({ planId, activityId, canEdit }: AttachmentListProps) {
  const attachments = useAttachments(planId, activityId)
  const upload = useUploadAttachment(planId, activityId)
  const remove = useDeleteAttachment(planId, activityId)
  const download = useDownloadAttachment(planId, activityId)
  const [localProblem, setLocalProblem] = useState<string | null>(null)
  const [toDelete, setToDelete] = useState<AttachmentResponse | null>(null)
  const list = attachments.data ?? []
  const uploadError = localProblem ?? serverFieldErrors(upload.error)[0]?.[1] ?? formErrorText(upload.error)
  const downloadError = formErrorText(download.error)

  function onPick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    upload.reset()
    const problem = attachmentProblem(file)
    setLocalProblem(problem)
    if (!problem) upload.mutate(file)
  }

  if (!canEdit && attachments.isSuccess && list.length === 0) return null

  return (
    <section className="flex flex-col gap-3 border-t border-line pt-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-headline-md">Załączniki</h3>
        {canEdit && (
          <label
            className={buttonClass(
              'secondary',
              'cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary',
            )}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">upload_file</span>
            {upload.isPending ? 'Wysyłanie…' : 'Dodaj PDF'}
            <input type="file" accept="application/pdf,.pdf" className="sr-only" disabled={upload.isPending} onChange={onPick} />
          </label>
        )}
      </div>
      {canEdit && <p className="text-label-sm text-on-surface-muted">Mapa, regulamin gry albo karta pracy. PDF do {MAX_ATTACHMENT_MB} MB.</p>}
      {uploadError && <p className="text-body-md text-status-changes">{uploadError}</p>}
      {downloadError && <p className="text-body-md text-status-changes">{downloadError}</p>}

      {attachments.isPending && <p className="text-body-md text-on-surface-muted">Ładowanie załączników…</p>}
      {attachments.isSuccess && list.length === 0 && <p className="text-body-md text-on-surface-muted">Brak załączników.</p>}
      {list.length > 0 && (
        <ul className="flex flex-col divide-y divide-line rounded-md border border-line">
          {list.map((attachment) => (
            <li key={attachment.id} className="flex items-center gap-3 px-3 py-2.5">
              <span className="material-symbols-outlined text-[20px] text-on-surface-muted" aria-hidden="true">picture_as_pdf</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body-md text-on-surface">{attachment.fileName}</span>
                <span className="block text-label-sm tabular-nums text-on-surface-muted">{formatFileSize(attachment.sizeBytes)}</span>
              </span>
              <Button variant="ghost" aria-label={`Pobierz ${attachment.fileName}`} onClick={() => download.mutate(attachment)}>
                Pobierz
              </Button>
              {canEdit && (
                <Button variant="ghost" aria-label={`Usuń ${attachment.fileName}`} onClick={() => setToDelete(attachment)}>
                  Usuń
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title="Usunąć załącznik?"
        confirmLabel="Usuń plik"
        pending={remove.isPending}
        error={formErrorText(remove.error)}
        onCancel={() => {
          setToDelete(null)
          remove.reset()
        }}
        onConfirm={() => toDelete && remove.mutate(toDelete.id, { onSuccess: () => setToDelete(null) })}
      >
        <p className="text-body-md text-on-surface-muted">„{toDelete?.fileName}” zniknie z zajęć.</p>
      </ConfirmDialog>
    </section>
  )
}
