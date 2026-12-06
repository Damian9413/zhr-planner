import { describe, expect, it } from 'vitest'
import type { UserRole, WorkPlanStatus } from '../api/types'
import { noteHint, planCapabilities, type PlanCapabilities } from './planAccess'

describe('noteHint', () => {
  it('explains why the note form is hidden', () => {
    expect(noteHint('KomendaHufca', 'Draft')).toContain('wyśle plan')
    expect(noteHint('KomendaHufca', 'Submitted')).toBeNull()
    expect(noteHint('KomendaHufca', 'ChangesRequest')).toBeNull()
    expect(noteHint('KomendantChoragwi', 'Submitted')).toBeNull()
  })
})

const roles: UserRole[] = ['Druzynowy', 'KomendaHufca', 'KomendantChoragwi']
const statuses: WorkPlanStatus[] = ['Draft', 'Submitted', 'ChangesRequest', 'Approved']

// every allowed pair, the rest is false like in the backend tests
const allowed: Record<keyof PlanCapabilities, string[]> = {
  canEdit: ['Druzynowy:Draft', 'Druzynowy:ChangesRequest'],
  canSubmit: ['Druzynowy:Draft', 'Druzynowy:ChangesRequest'],
  canRequestChanges: ['KomendaHufca:Submitted'],
  canApprove: ['KomendaHufca:Submitted'],
  canAddNote: ['KomendaHufca:Submitted', 'KomendaHufca:ChangesRequest'],
  canAddressNote: ['Druzynowy:ChangesRequest'],
  canDelete: ['Druzynowy:Draft'],
  canAddTask: ['Druzynowy:Draft', 'Druzynowy:ChangesRequest'],
  canChangeTask: ['Druzynowy:Draft', 'Druzynowy:Submitted', 'Druzynowy:ChangesRequest', 'Druzynowy:Approved'],
}

const names: (keyof PlanCapabilities)[] = [
  'canEdit',
  'canSubmit',
  'canRequestChanges',
  'canApprove',
  'canAddNote',
  'canAddressNote',
  'canDelete',
  'canAddTask',
  'canChangeTask',
]

describe('planCapabilities', () => {
  for (const role of roles) {
    for (const status of statuses) {
      it(`${role} with ${status}`, () => {
        const capabilities = planCapabilities(role, status)
        for (const name of names) {
          expect([name, capabilities[name]]).toEqual([name, allowed[name].includes(`${role}:${status}`)])
        }
      })
    }
  }
})
