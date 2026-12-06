import { useState, type FormEvent } from 'react'
import type { PlanCapabilities } from '../../../shared/access/planAccess'
import { ApiError } from '../../../shared/api/apiClient'
import type { ReviewNoteResponse, ReviewRoundResponse } from '../../../shared/api/types'
import { Button } from '../../../shared/ui/Button'
import { Card } from '../../../shared/ui/Card'
import { Textarea } from '../../../shared/ui/Input'
import { useAddNote, useAddressNote } from '../api'
import { noteAnchorLabel, targetLabel, type NoteTarget } from '../notes'

type ReviewMarginProps = {
  planId: number
  rounds: ReviewRoundResponse[]
  capabilities: PlanCapabilities
  target: NoteTarget
  onResetTarget: () => void
  onFocusNote: (note: ReviewNoteResponse) => void
}

function errorText(error: unknown, field: string) {
  if (!(error instanceof ApiError)) return error ? 'Nie udało się zapisać.' : ''
  return error.fieldErrors[field]?.[0] || error.detail || 'Nie udało się zapisać.'
}

function AddNoteForm({ planId, target, onResetTarget }: { planId: number; target: NoteTarget; onResetTarget: () => void }) {
  const [text, setText] = useState('')
  const addNote = useAddNote(planId)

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
        error={errorText(addNote.error, 'text')}
        onChange={(event) => setText(event.target.value)}
      />
      <Button type="submit" disabled={text.trim() === '' || addNote.isPending}>
        {addNote.isPending ? 'Zapisywanie…' : 'Dodaj uwagę'}
      </Button>
    </form>
  )
}

function AddressForm({ planId, noteId }: { planId: number; noteId: number }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const address = useAddressNote(planId)

  if (!open) {
    return (
      <Button variant="secondary" className="self-start" onClick={() => setOpen(true)}>
        Oznacz jako poprawione
      </Button>
    )
  }

  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        address.mutate({ noteId, addressedNote: text })
      }}
    >
      <Textarea
        id={`addressed-${noteId}`}
        label="Co poprawiłeś (opcjonalnie)"
        value={text}
        maxLength={500}
        error={errorText(address.error, 'addressedNote')}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="flex gap-2">
        <Button type="submit" disabled={address.isPending}>
          Zapisz
        </Button>
        <Button variant="ghost" onClick={() => setOpen(false)}>
          Anuluj
        </Button>
      </div>
    </form>
  )
}

function NoteItem({ note, planId, canAddress, onFocus }: { note: ReviewNoteResponse; planId: number; canAddress: boolean; onFocus: () => void }) {
  const hasCell = note.date !== null && note.block !== null
  return (
    <li className="flex flex-col gap-2 border-t border-line px-4 py-3 first:border-t-0">
      <div className="flex items-center justify-between gap-2">
        {hasCell ? (
          <button
            type="button"
            onClick={onFocus}
            className="text-left text-label-sm text-on-surface underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {noteAnchorLabel(note)}
          </button>
        ) : (
          <span className="text-label-sm text-on-surface">{noteAnchorLabel(note)}</span>
        )}
        <time dateTime={note.createdAt} className="shrink-0 text-label-sm text-on-surface-muted tabular-nums">
          {new Date(note.createdAt).toLocaleDateString('pl-PL')}
        </time>
      </div>
      <p className="whitespace-pre-line text-body-md text-on-surface">{note.text ?? 'Bez komentarza'}</p>
      {!note.isRoundComment && (
        <p className={note.isAddressed ? 'text-label-sm text-status-approved' : 'text-label-sm text-status-changes'}>
          {note.isAddressed ? 'Poprawione' : 'Do poprawy'}
          {note.addressedNote && <span className="text-on-surface-muted"> · {note.addressedNote}</span>}
        </p>
      )}
      {canAddress && !note.isRoundComment && !note.isAddressed && <AddressForm planId={planId} noteId={note.id} />}
    </li>
  )
}

export function ReviewMargin({ planId, rounds, capabilities, target, onResetTarget, onFocusNote }: ReviewMarginProps) {
  return (
    <Card className="w-full shrink-0 xl:sticky xl:top-6 xl:w-80">
      <h2 className="border-b border-line px-4 py-3 text-label-lg">Uwagi komendy</h2>
      {capabilities.canAddNote && <AddNoteForm planId={planId} target={target} onResetTarget={onResetTarget} />}
      {rounds.length === 0 && <p className="px-4 py-6 text-body-md text-on-surface-muted">Nie ma jeszcze żadnych uwag.</p>}
      {rounds.map((round) => (
        <section key={round.roundNumber ?? 'open'} aria-label={round.roundNumber === null ? 'Bieżąca runda' : `Runda ${round.roundNumber}`}>
          <h3 className="bg-surface-subtle px-4 py-2 text-label-sm text-on-surface-muted">
            {round.roundNumber === null ? 'Bieżąca runda' : `Runda ${round.roundNumber}`}
          </h3>
          <ul>
            {round.notes.map((note) => (
              <NoteItem
                key={note.id}
                note={note}
                planId={planId}
                canAddress={capabilities.canAddressNote}
                onFocus={() => onFocusNote(note)}
              />
            ))}
          </ul>
        </section>
      ))}
    </Card>
  )
}
