import { useState, type FormEvent } from 'react'
import { ApiError } from '../../../shared/api/apiClient'
import { formErrorText } from '../../../shared/api/formErrors'
import type { ReviewNoteResponse } from '../../../shared/api/types'
import { Button } from '../../../shared/ui/Button'
import { Textarea } from '../../../shared/ui/Input'
import { useAddressNote, useReplyNote } from '../api'

type NoteAnswerProps = {
  planId: number
  note: ReviewNoteResponse
  canAnswer: boolean
}

// answering and closing are two steps, komenda sees the answer while the note is open
export function NoteAnswer({ planId, note, canAnswer }: NoteAnswerProps) {
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(note.addressedNote ?? '')
  const reply = useReplyNote(planId)
  const close = useAddressNote(planId)
  const fieldError = reply.error instanceof ApiError ? reply.error.fieldErrors.reply?.[0] : undefined
  const closeError = formErrorText(close.error)

  function save(event: FormEvent) {
    event.preventDefault()
    reply.mutate({ noteId: note.id, reply: text }, { onSuccess: () => setEditing(false) })
  }

  function startEditing() {
    setText(note.addressedNote ?? '')
    reply.reset()
    setEditing(true)
  }

  return (
    <div className="flex flex-col gap-2">
      {note.addressedNote && !editing && (
        <p className="border-l-2 border-line pl-3 text-body-md text-on-surface">
          <span className="block text-label-sm text-on-surface-muted">Odpowiedź drużynowego</span>
          <span className="whitespace-pre-line">{note.addressedNote}</span>
        </p>
      )}

      {canAnswer && editing && (
        <form className="flex flex-col gap-2" onSubmit={save}>
          <Textarea
            id={`reply-${note.id}`}
            label="Odpowiedź dla komendy"
            value={text}
            maxLength={500}
            hint={`${text.length}/500 · uwaga zostaje otwarta`}
            error={fieldError || formErrorText(reply.error) || undefined}
            onChange={(event) => setText(event.target.value)}
          />
          <div className="flex gap-2">
            <Button type="submit" disabled={reply.isPending}>
              {reply.isPending ? 'Zapisywanie…' : 'Zapisz odpowiedź'}
            </Button>
            <Button variant="ghost" onClick={() => setEditing(false)}>
              Anuluj
            </Button>
          </div>
        </form>
      )}

      {canAnswer && !editing && (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={startEditing}>
            {note.addressedNote ? 'Zmień odpowiedź' : 'Odpowiedz'}
          </Button>
          <Button variant="secondary" disabled={close.isPending} onClick={() => close.mutate(note.id)}>
            {close.isPending ? 'Zamykanie…' : 'Zamknij uwagę'}
          </Button>
        </div>
      )}
      {closeError && <p className="text-label-sm text-status-changes">{closeError}</p>}
    </div>
  )
}
