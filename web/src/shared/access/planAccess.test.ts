import { describe, expect, it } from 'vitest'
import type { UserRole, WorkPlanStatus } from '../api/types'
import { planCapabilities, type PlanCapabilities } from './planAccess'

const roles: UserRole[] = ['Druzynowy', 'KomendaHufca', 'KomendantChoragwi']
const statuses: WorkPlanStatus[] = ['Draft', 'Submitted', 'ChangesRequest', 'Approved']

// every allowed pair, the rest is false like in the backend tests
const allowed: Record<keyof PlanCapabilities, string[]> = {
  canEdit: ['Druzynowy:Draft', 'Druzynowy:ChangesRequest'],
  canSubmit: ['Druzynowy:Draft', 'Druzynowy:ChangesRequest'],
  canRequestChanges: ['KomendaHufca:Submitted'],
  canApprove: ['KomendaHufca:Submitted'],
  canAddNote: ['KomendaHufca:Submitted'],
  canAddressNote: ['Druzynowy:ChangesRequest'],
  canDelete: ['Druzynowy:Draft'],
}

const names: (keyof PlanCapabilities)[] = [
  'canEdit',
  'canSubmit',
  'canRequestChanges',
  'canApprove',
  'canAddNote',
  'canAddressNote',
  'canDelete',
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
