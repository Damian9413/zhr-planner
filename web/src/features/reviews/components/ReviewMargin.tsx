import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import type { PlanCapabilities } from '../../../shared/access/planAccess'
import { ApiError } from '../../../shared/api/apiClient'
import { formErrorText } from '../../../shared/api/formErrors'
import type { ReviewNoteResponse, ReviewRoundResponse } from '../../../shared/api/types'
import { Button } from '../../../shared/ui/Button'
import { Card } from '../../../shared/ui/Card'
import { Textarea } from '../../../shared/ui/Input'
import { useAddNote } from '../api'
import { isOpenTask, noteAnchorLabel, targetLabel, type NoteTarget } from '../notes'
import { NoteAnswer } from './NoteAnswer'

type ReviewMarginProps = {
  planId: number
  rounds: ReviewRoundResponse[]
  capabilities: PlanCapabilities
  hint: string | null
  target: NoteTarget
  onResetTarget: () => void
  onFocusNote: (note: ReviewNoteResponse) => void
}

function roundLabel(roundNumber: number | null) {
  return roundNumber === null ? 'Bieżąca runda' : `Runda ${roundNumber}`
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('pl-PL')
}

function AddNoteForm({ planId, target, onResetTarget }: { planId: number; target: NoteTarget; onResetTarget: () => void }) {
  const [text, setText] = useState('')
  const addNote = useAddNote(planId)
  const fieldError = addNote.error instanceof ApiError ? addNote.error.fieldErrors.text?.[0] : undefined

  function submit(event: FormEvent) {
    event.preventDefault()
    addNote.mutate(
      { target, text },
      {
        onSuccess: () => {
          setText('')
          onResetTarget()
        },
      },
    )
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3 border-b border-line p-4">
      <div className="flex items-center justify-between gap-2 text-label-sm">
        <span className="text-on-surface-muted">
          Uwaga do: <span className="text-on-surface">{targetLabel(target)}</span>
        </span>
        {target.kind !== 'plan' && (
          <Button variant="ghost" onClick={onResetTarget}>
            cały plan
          </Button>
        )}
      </div>
      <Textarea
        id="note-text"
        label="Treść uwagi"
        hideLabel
        value={text}
        maxLength={1000}
        placeholder="Co trzeba poprawić?"
        hint={`${text.length}/1000 · kliknij komórkę albo zajęcia, żeby przypiąć uwagę`}
        error={fieldError || formErrorText(addNote.error) || undefined}
        onChange={(event) => setText(event.target.value)}
      />
      <Button type="submit" disabled={text.trim() === '' || addNote.isPending}>
        {addNote.isPending ? 'Zapisywanie…' : 'Dodaj uwagę'}
      </Button>
    </form>
  )
}

function Anchor({ note, onFocus }: { note: ReviewNoteResponse; onFocus: () => void }) {
  // a note can be shown when its activity still exists or its cell is known
  const canShow = note.activityId !== null || (note.date !== null && note.block !== null)
  if (!canShow) return <span className="text-label-sm text-on-surface">{noteAnchorLabel(note)}</span>
  return (
    <button
      type="button"
      onClick={onFocus}
      title="Pokaż w harmonogramie"
      className="inline-flex items-center gap-1 text-left text-label-sm text-on-surface underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <span className="material-symbols-outlined text-[14px] text-on-surface-muted" aria-hidden="true">my_location</span>
      {noteAnchorLabel(note)}
    </button>
  )
}

// the version komenda was reading, older notes have none
function VersionChip({ planId, version }: { planId: number; version: number | null }) {
  if (version === null) return null
  return (
    <Link
      to={`/plany/${planId}/wersje/${version}`}
      title="Pokaż wersję planu, do której jest ta uwaga"
      className="shrink-0 rounded-sm border border-line px-1.5 py-0.5 text-label-sm text-on-surface-muted tabular-nums hover:border-on-surface-muted hover:text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      wersja {version}
    </Link>
  )
}

function OpenNote({ note, planId, canAddress, onFocus }: { note: ReviewNoteResponse; planId: number; canAddress: boolean; onFocus: () => void }) {
  return (
    <li className="flex flex-col gap-2 border-t border-line px-4 py-3 first:border-t-0">
      <div className="flex items-center justify-between gap-2">
        <Anchor note={note} onFocus={onFocus} />
        <span className="flex shrink-0 items-center gap-2">
          <VersionChip planId={planId} version={note.snapshotVersion} />
          <span className="text-label-sm text-on-surface-muted">{roundLabel(note.roundNumber)}</span>
        </span>
      </div>
      <p className="whitespace-pre-line text-body-md text-on-surface">{note.text}</p>
      <p className="text-label-sm text-status-changes">Do poprawy · {formatDate(note.createdAt)}</p>
      <NoteAnswer planId={planId} note={note} canAnswer={canAddress} />
    </li>
  )
}

function HistoryNote({ note, planId, onFocus }: { note: ReviewNoteResponse; planId: number; onFocus: () => void }) {
  return (
    <li className="flex flex-col gap-1.5 border-t border-line px-4 py-3 first:border-t-0">
      <div className="flex items-center justify-between gap-2">
        <Anchor note={note} onFocus={onFocus} />
        <span className="flex shrink-0 items-center gap-2">
          <VersionChip planId={planId} version={note.snapshotVersion} />
          <time dateTime={note.createdAt} className="text-label-sm text-on-surface-muted tabular-nums">
            {formatDate(note.createdAt)}
          </time>
        </span>
      </div>
      <p className="whitespace-pre-line text-body-md text-on-surface-muted">{note.text ?? 'Bez komentarza'}</p>
      {note.isAddressed && (
        <p className="text-label-sm text-status-approved">
          Zamknięta{note.addressedAt && ` ${formatDate(note.addressedAt)}`}
          {note.addressedNote && <span className="block pt-0.5 text-body-md text-on-surface">Odpowiedź: {note.addressedNote}</span>}
        </p>
      )}
    </li>
  )
}

export function ReviewMargin({ planId, rounds, capabilities, hint, target, onResetTarget, onFocusNote }: ReviewMarginProps) {
  const open = rounds.flatMap((round) => round.notes).filter(isOpenTask)
  const history = rounds
    .map((round) => ({ ...round, notes: round.notes.filter((note) => !isOpenTask(note)) }))
    .filter((round) => round.notes.length > 0)
  const historyCount = history.reduce((sum, round) => sum + round.notes.length, 0)

  return (
    <Card className="w-full shrink-0 xl:sticky xl:top-6 xl:w-80">
      <h2 className="border-b border-line px-4 py-3 text-label-lg">Uwagi komendy</h2>
      {capabilities.canAddNote && <AddNoteForm planId={planId} target={target} onResetTarget={onResetTarget} />}
      {hint && (
        <p className="flex gap-2 border-b border-line px-4 py-3 text-label-sm text-on-surface-muted">
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            info
          </span>
          {hint}
        </p>
      )}

      <section aria-label="Otwarte uwagi">
        <h3 className="bg-surface-subtle px-4 py-2 text-label-sm text-on-surface-muted">Otwarte · {open.length}</h3>
        {open.length === 0 ? (
          <p className="px-4 py-4 text-body-md text-on-surface-muted">Nie ma otwartych uwag.</p>
        ) : (
          <ul>
            {open.map((note) => (
              <OpenNote key={note.id} note={note} planId={planId} canAddress={capabilities.canAddressNote} onFocus={() => onFocusNote(note)} />
            ))}
          </ul>
        )}
      </section>

      {historyCount > 0 && (
        <details className="group border-t border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between bg-surface-subtle px-4 py-2 text-label-sm text-on-surface-muted hover:text-on-surface">
            Historia · {historyCount}
            <span className="material-symbols-outlined text-[16px] transition-transform group-open:rotate-180" aria-hidden="true">
              expand_more
            </span>
          </summary>
          {history.map((round) => (
            <section key={round.roundNumber ?? 'open'} aria-label={roundLabel(round.roundNumber)}>
              <h4 className="border-t border-line px-4 pt-3 text-label-sm text-on-surface-muted">{roundLabel(round.roundNumber)}</h4>
              <ul>
                {round.notes.map((note) => (
                  <HistoryNote key={note.id} note={note} planId={planId} onFocus={() => onFocusNote(note)} />
                ))}
              </ul>
            </section>
          ))}
        </details>
      )}
    </Card>
  )
}
