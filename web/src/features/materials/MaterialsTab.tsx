import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { formErrorText, serverFieldErrors } from '../../shared/api/formErrors'
import type { MaterialResponse } from '../../shared/api/types'
import { fileProblem, MAX_FILE_MB } from '../../shared/format/fileCheck'
import { formatFileSize } from '../../shared/format/labels'
import { Button } from '../../shared/ui/Button'
import { buttonClass } from '../../shared/ui/buttonClass'
import { Card } from '../../shared/ui/Card'
import { ConfirmDialog } from '../../shared/ui/ConfirmDialog'
import { FileButton } from '../../shared/ui/FileButton'
import { FilePreviewPanel } from '../../shared/ui/FilePreviewPanel'
import { panelItem, usePanelParam } from '../../shared/ui/usePanelParam'
import { CharacteristicsPanel } from '../workplans/components/CharacteristicsPanel'
import { usePlanContext } from '../workplans/planContext'
import { materialFilePath, useDeleteMaterial, useDownloadMaterial, useMaterials, useUploadMaterial } from './api'
import { MaterialPanel } from './MaterialPanel'
import { linkHost } from './schema'

const fileExtensions = ['.pdf', '.jpg', '.jpeg', '.png']

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('pl-PL')
}

function Section({ title, empty, children }: { title: string; empty: string; children: ReactNode[] }) {
  return (
    <Card>
      <h2 className="flex items-baseline justify-between border-b border-line px-4 py-3 text-label-lg">
        {title}
        <span className="text-label-sm text-on-surface-muted tabular-nums">{children.length}</span>
      </h2>
      {children.length === 0 ? <p className="px-4 py-3 text-body-md text-on-surface-muted">{empty}</p> : <ul className="divide-y divide-line">{children}</ul>}
    </Card>
  )
}

function RowActions({ canEdit, editTo, label, onDelete }: { canEdit: boolean; editTo?: string; label: string; onDelete: () => void }) {
  if (!canEdit) return null
  return (
    <span className="flex shrink-0 gap-0.5">
      {editTo && (
        <Link to={editTo} aria-label={`Edytuj: ${label}`} className={buttonClass('ghost')}>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">edit</span>
        </Link>
      )}
      <Button variant="ghost" aria-label={`Usuń: ${label}`} onClick={onDelete}>
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>
      </Button>
    </span>
  )
}

// notes, links and files of the plan, the leader edits them, everyone with access reads them
export function MaterialsTab() {
  const { plan, capabilities } = usePlanContext()
  const materials = useMaterials(plan.id)
  const upload = useUploadMaterial(plan.id)
  const remove = useDeleteMaterial(plan.id)
  const download = useDownloadMaterial(plan.id)
  const [localProblem, setLocalProblem] = useState<string | null>(null)
  const [toDelete, setToDelete] = useState<MaterialResponse | null>(null)
  const list = materials.data ?? []
  const notes = list.filter((material) => material.kind === 'Note')
  const links = list.filter((material) => material.kind === 'Link')
  const files = list.filter((material) => material.kind === 'File')
  const notePanel = usePanelParam('notatka')
  const linkPanel = usePanelParam('link')
  const characteristicsPanel = usePanelParam('charakterystyka')
  const previewPanel = usePanelParam('podglad')
  const previewFile = files.find((file) => String(file.id) === previewPanel.value)
  const editingNote = panelItem(notePanel.value, notes, 'nowa')
  const editingLink = panelItem(linkPanel.value, links)
  const canEdit = capabilities.canEdit
  const fileError = localProblem ?? serverFieldErrors(upload.error)[0]?.[1] ?? (formErrorText(upload.error) || formErrorText(download.error))

  function onPick(file: File) {
    upload.reset()
    const problem = fileProblem(file, fileExtensions, 'Dodaj plik PDF, JPG albo PNG.')
    setLocalProblem(problem)
    if (!problem) upload.mutate(file)
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-xl text-body-md text-on-surface-muted">Wszystko, co przyda się przy tym wyjeździe: notatki, linki i pliki do {MAX_FILE_MB} MB.</p>
        {canEdit && (
          <div className="flex flex-wrap gap-2">
            <Link to="?notatka=nowa" className={buttonClass('secondary')}>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">sticky_note_2</span>
              Nowa notatka
            </Link>
            <Link to="?link=nowy" className={buttonClass('secondary')}>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">link</span>
              Nowy link
            </Link>
            <FileButton label="Dodaj plik" accept="application/pdf,.pdf,image/jpeg,.jpg,.jpeg,image/png,.png" pending={upload.isPending} onPick={onPick} />
          </div>
        )}
      </div>
      {fileError && <p className="text-body-md text-status-changes">{fileError}</p>}

      <Card className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-label-lg">Charakterystyka drużyny</h2>
          {canEdit && (
            <Link to="?charakterystyka=edycja" className={buttonClass('ghost')}>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">edit</span>
              {plan.characteristics ? 'Edytuj' : 'Dodaj'}
            </Link>
          )}
        </div>
        <p className="mt-1.5 whitespace-pre-line text-body-md text-on-surface-muted">
          {plan.characteristics ?? 'Drużynowy nie opisał jeszcze drużyny przed tym wyjazdem.'}
        </p>
      </Card>
      {materials.isPending && <p className="text-body-md text-on-surface-muted">Ładowanie notatek…</p>}

      {materials.isSuccess && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="lg:row-span-2">
            <Section title="Notatki" empty="Brak notatek.">
              {notes.map((note) => (
                <li key={note.id} className="flex items-start justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-label-lg text-on-surface">{note.title}</p>
                    <p className="mt-1 whitespace-pre-line text-body-md text-on-surface-muted">{note.text}</p>
                    <p className="mt-1.5 text-label-sm tabular-nums text-on-surface-muted">{formatDate(note.createdAt)}</p>
                  </div>
                  <RowActions canEdit={canEdit} editTo={`?notatka=${note.id}`} label={note.title} onDelete={() => setToDelete(note)} />
                </li>
              ))}
            </Section>
          </div>

          <Section title="Linki" empty="Brak linków.">
            {links.map((link) => (
              <li key={link.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <a
                  href={link.url ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-w-0 items-center gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <span className="material-symbols-outlined text-[20px] text-on-surface-muted" aria-hidden="true">open_in_new</span>
                  <span className="min-w-0">
                    <span className="block truncate text-body-md text-on-surface underline-offset-4 hover:underline">{link.title}</span>
                    <span className="block truncate text-label-sm text-on-surface-muted">{linkHost(link.url ?? '')}</span>
                  </span>
                </a>
                <RowActions canEdit={canEdit} editTo={`?link=${link.id}`} label={link.title} onDelete={() => setToDelete(link)} />
              </li>
            ))}
          </Section>

          <Section title="Pliki" empty="Brak plików.">
            {files.map((file) => (
              <li key={file.id} className="flex items-center gap-3 px-4 py-2.5">
                <span className="material-symbols-outlined text-[20px] text-on-surface-muted" aria-hidden="true">
                  {file.contentType === 'application/pdf' ? 'picture_as_pdf' : 'image'}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body-md text-on-surface">{file.title}</span>
                  <span className="block text-label-sm tabular-nums text-on-surface-muted">{formatFileSize(file.sizeBytes ?? 0)}</span>
                </span>
                <Link to={`?podglad=${file.id}`} aria-label={`Podgląd ${file.title}`} className={buttonClass('ghost')}>
                  Podgląd
                </Link>
                <Button variant="ghost" aria-label={`Pobierz ${file.title}`} onClick={() => download.mutate(file)}>
                  Pobierz
                </Button>
                <RowActions canEdit={canEdit} label={file.title} onDelete={() => setToDelete(file)} />
              </li>
            ))}
          </Section>
        </div>
      )}

      {previewFile && (
        <FilePreviewPanel
          title={previewFile.title}
          fileName={previewFile.fileName ?? previewFile.title}
          contentType={previewFile.contentType ?? ''}
          path={materialFilePath(plan.id, previewFile.id)}
          onDownload={() => download.mutate(previewFile)}
          onClose={previewPanel.close}
        />
      )}
      {canEdit && characteristicsPanel.value === 'edycja' && <CharacteristicsPanel plan={plan} onClose={characteristicsPanel.close} />}
      {canEdit && editingNote.isOpen && <MaterialPanel key={notePanel.value} planId={plan.id} kind="Note" material={editingNote.item} onClose={notePanel.close} />}
      {canEdit && editingLink.isOpen && <MaterialPanel key={linkPanel.value} planId={plan.id} kind="Link" material={editingLink.item} onClose={linkPanel.close} />}

      <ConfirmDialog
        open={toDelete !== null}
        title="Usunąć z notatek planu?"
        confirmLabel="Usuń"
        confirmTwice
        pending={remove.isPending}
        error={formErrorText(remove.error)}
        onCancel={() => {
          setToDelete(null)
          remove.reset()
        }}
        onConfirm={() => toDelete && remove.mutate(toDelete.id, { onSuccess: () => setToDelete(null) })}
      >
        <p className="text-body-md text-on-surface-muted">„{toDelete?.title}” zniknie z planu.</p>
      </ConfirmDialog>
    </>
  )
}
