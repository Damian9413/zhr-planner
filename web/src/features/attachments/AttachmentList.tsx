import { useState } from 'react'
import { formErrorText, serverFieldErrors } from '../../shared/api/formErrors'
import type { AttachmentResponse } from '../../shared/api/types'
import { fileProblem, MAX_FILE_MB } from '../../shared/format/fileCheck'
import { formatFileSize } from '../../shared/format/labels'
import { Button } from '../../shared/ui/Button'
import { ConfirmDialog } from '../../shared/ui/ConfirmDialog'
import { FileButton } from '../../shared/ui/FileButton'
import { FilePreviewPanel } from '../../shared/ui/FilePreviewPanel'
import { usePanelParam } from '../../shared/ui/usePanelParam'
import { attachmentFilePath, useAttachments, useDeleteAttachment, useDownloadAttachment, useUploadAttachment } from './api'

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
  // the preview keeps the activity panel in the url, so it opens on top of it
  const preview = usePanelParam('zalacznik')
  const previewFile = list.find((attachment) => String(attachment.id) === preview.value)
  const uploadError = localProblem ?? serverFieldErrors(upload.error)[0]?.[1] ?? formErrorText(upload.error)
  const downloadError = formErrorText(download.error)

  function onPick(file: File) {
    upload.reset()
    const problem = fileProblem(file, ['.pdf'], 'Dodaj plik PDF.')
    setLocalProblem(problem)
    if (!problem) upload.mutate(file)
  }

  if (!canEdit && attachments.isSuccess && list.length === 0) return null

  return (
    <section className="flex flex-col gap-3 border-t border-line pt-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-headline-md">Załączniki</h3>
        {canEdit && (
          <FileButton label="Dodaj PDF" accept="application/pdf,.pdf" pending={upload.isPending} onPick={onPick} />
        )}
      </div>
      {canEdit && <p className="text-label-sm text-on-surface-muted">Mapa, regulamin gry albo karta pracy. PDF do {MAX_FILE_MB} MB.</p>}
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
              <Button variant="ghost" aria-label={`Podgląd ${attachment.fileName}`} onClick={() => preview.open(String(attachment.id))}>
                Podgląd
              </Button>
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

      {previewFile && (
        <FilePreviewPanel
          title={previewFile.fileName}
          fileName={previewFile.fileName}
          contentType="application/pdf"
          path={attachmentFilePath(planId, activityId, previewFile.id)}
          onDownload={() => download.mutate(previewFile)}
          onClose={preview.close}
        />
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title="Usunąć załącznik?"
        confirmLabel="Usuń plik"
        confirmTwice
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
