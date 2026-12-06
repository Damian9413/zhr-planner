import { useState, type FormEvent } from 'react'
import type { PlanCapabilities } from '../../../shared/access/planAccess'
import { ApiError } from '../../../shared/api/apiClient'
import { formErrorText } from '../../../shared/api/formErrors'
import type { ActivityResponse } from '../../../shared/api/types'
import { Button } from '../../../shared/ui/Button'
import { Textarea } from '../../../shared/ui/Input'
import { useAddNote, useReviews } from '../api'
import { isOpenTask } from '../notes'
import { NoteAnswer } from './NoteAnswer'

type ActivityNotesProps = {
  planId: number
  activity: ActivityResponse
  capabilities: PlanCapabilities
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('pl-PL')
}

// komenda writes a note right next to the description, the leader answers it in the same place
export function ActivityNotes({ planId, activity, capabilities }: ActivityNotesProps) {
  const rounds = useReviews(planId).data ?? []
  const addNote = useAddNote(planId)
  const [text, setText] = useState('')
  const notes = rounds
    .flatMap((round) => round.notes)
    .filter((note) => note.activityId === activity.id)
    .sort((a, b) => Number(isOpenTask(b)) - Number(isOpenTask(a)))
  const fieldError = addNote.error instanceof ApiError ? addNote.error.fieldErrors.text?.[0] : undefined

  if (!capabilities.canAddNote && notes.length === 0) return null

  function submit(event: FormEvent) {
    event.preventDefault()
    addNote.mutate({ target: { kind: 'activity', activityId: activity.id, name: activity.name }, text }, { onSuccess: () => setText('') })
  }

  return (
    <section className="flex flex-col gap-3 border-t border-line pt-5">
      <h3 className="text-headline-md">Uwagi komendy</h3>

      {notes.length === 0 ? (
        <p className="text-body-md text-on-surface-muted">Te zajęcia nie mają jeszcze uwag.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line rounded-md border border-line">
          {notes.map((note) => (
            <li key={note.id} className="flex flex-col gap-2 px-3 py-2.5">
              <p className="whitespace-pre-line text-body-md text-on-surface">{note.text}</p>
              <p className={isOpenTask(note) ? 'text-label-sm text-status-changes' : 'text-label-sm text-status-approved'}>
                {isOpenTask(note) ? 'Do poprawy' : 'Zamknięta'} · {formatDate(note.createdAt)}
                {note.roundNumber !== null && ` · runda ${note.roundNumber}`}
              </p>
              <NoteAnswer planId={planId} note={note} canAnswer={capabilities.canAddressNote && isOpenTask(note)} />
            </li>
          ))}
        </ul>
      )}

      {capabilities.canAddNote && (
        <form onSubmit={submit} className="flex flex-col gap-2">
          <Textarea
            id={`activity-note-${activity.id}`}
            label="Nowa uwaga do tych zajęć"
            value={text}
            maxLength={1000}
            placeholder="Co trzeba poprawić?"
            hint={`${text.length}/1000`}
            error={fieldError || formErrorText(addNote.error) || undefined}
            onChange={(event) => setText(event.target.value)}
          />
          <div>
            <Button type="submit" disabled={text.trim() === '' || addNote.isPending}>
              {addNote.isPending ? 'Zapisywanie…' : 'Dodaj uwagę'}
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}
