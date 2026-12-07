import { describe, expect, it } from 'vitest'
import type { ReviewNoteResponse } from '../../shared/api/types'
import { isOpenTask, noteAnchorLabel, openNotesSummary } from './notes'

function note(fields: Partial<ReviewNoteResponse>): ReviewNoteResponse {
  return {
    id: 1,
    roundNumber: null,
    snapshotVersion: null,
    activityId: null,
    activityName: null,
    date: null,
    block: null,
    isRoundComment: false,
    text: 'x',
    createdByUserId: 2,
    createdAt: '2027-01-10T10:00:00Z',
    isAddressed: false,
    addressedNote: null,
    addressedAt: null,
    ...fields,
  }
}

describe('noteAnchorLabel', () => {
  it('names every kind of anchor', () => {
    expect(noteAnchorLabel(note({ isRoundComment: true }))).toBe('Komentarz do rundy')
    expect(noteAnchorLabel(note({ activityId: 3, activityName: 'Gra', date: '2027-01-15', block: 'First' }))).toBe('Gra')
    expect(noteAnchorLabel(note({ activityName: 'Gra' }))).toBe('Gra (zajęcia usunięte)')
    expect(noteAnchorLabel(note({ date: '2027-01-15', block: 'Second' }))).toBe('pt 15.01 · II blok')
    expect(noteAnchorLabel(note({}))).toBe('Cały plan')
  })
})

describe('isOpenTask', () => {
  it('skips round comments and addressed notes', () => {
    expect(isOpenTask(note({}))).toBe(true)
    expect(isOpenTask(note({ isAddressed: true }))).toBe(false)
    expect(isOpenTask(note({ isRoundComment: true }))).toBe(false)
  })
})

describe('openNotesSummary', () => {
  it('counts open notes and the ones without an answer', () => {
    const rounds = [
      { roundNumber: null, notes: [note({ id: 1 }), note({ id: 2, addressedNote: 'Dodam apel' })] },
      { roundNumber: 1, notes: [note({ id: 3, isAddressed: true }), note({ id: 4, isRoundComment: true }), note({ id: 5 })] },
    ]
    expect(openNotesSummary(rounds)).toEqual({ open: 3, unanswered: 2 })
    expect(openNotesSummary([])).toEqual({ open: 0, unanswered: 0 })
  })
})
