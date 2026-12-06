import { useState } from 'react'
import { formErrorText } from '../../../shared/api/formErrors'
import { ApiError } from '../../../shared/api/apiClient'
import { Button } from '../../../shared/ui/Button'
import { Textarea } from '../../../shared/ui/Input'
import { useAddressNote } from '../api'

// the reply is saved together with closing the note, the api has no thread
export function AddressForm({ planId, noteId }: { planId: number; noteId: number }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const address = useAddressNote(planId)
  const fieldError = address.error instanceof ApiError ? address.error.fieldErrors.addressedNote?.[0] : undefined

  if (!open) {
    return (
      <Button variant="secondary" className="self-start" onClick={() => setOpen(true)}>
        Odpowiedz i zamknij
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
        label="Odpowiedź: co poprawiłeś (opcjonalnie)"
        value={text}
        maxLength={500}
        hint={`${text.length}/500 · uwaga trafi do historii`}
        error={fieldError || formErrorText(address.error) || undefined}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="flex gap-2">
        <Button type="submit" disabled={address.isPending}>
          {address.isPending ? 'Zapisywanie…' : 'Zamknij uwagę'}
        </Button>
        <Button variant="ghost" onClick={() => setOpen(false)}>
          Anuluj
        </Button>
      </div>
    </form>
  )
}
