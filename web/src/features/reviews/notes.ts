import type { ReviewNoteResponse, ReviewRoundResponse, ScheduleBlock } from '../../shared/api/types'
import { formatDay, scheduleBlockLabel } from '../../shared/format/labels'

export type NoteTarget =
  | { kind: 'plan' }
  | { kind: 'cell'; date: string; block: ScheduleBlock }
  | { kind: 'activity'; activityId: number; name: string }

export function cellLabel(date: string, block: ScheduleBlock) {
  return `${formatDay(date)} · ${scheduleBlockLabel[block]}`
}

export function targetLabel(target: NoteTarget) {
  if (target.kind === 'cell') return cellLabel(target.date, target.block)
  if (target.kind === 'activity') return target.name
  return 'Cały plan'
}

// the kind comes from the fields, only the round comment has its own flag
export function noteAnchorLabel(note: ReviewNoteResponse) {
  if (note.isRoundComment) return 'Komentarz do rundy'
  if (note.activityName) return note.activityId === null ? `${note.activityName} (zajęcia usunięte)` : note.activityName
  if (note.date && note.block) return cellLabel(note.date, note.block)
  return 'Cały plan'
}

// open notes are tasks the leader still has to fix
export function isOpenTask(note: ReviewNoteResponse) {
  return !note.isRoundComment && !note.isAddressed
}

// notes still open before a new submit, and how many of them have no answer yet
export function openNotesSummary(rounds: ReviewRoundResponse[]) {
  const open = rounds.flatMap((round) => round.notes).filter(isOpenTask)
  return { open: open.length, unanswered: open.filter((note) => !note.addressedNote).length }
}
