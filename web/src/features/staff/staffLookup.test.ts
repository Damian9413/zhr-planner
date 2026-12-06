import { describe, expect, it } from 'vitest'
import type { ActivityResponse, StaffColor, StaffMemberResponse } from '../../shared/api/types'
import { nextFreeColor, responsibleName, staffById } from './staffLookup'

function member(id: number, color: StaffColor): StaffMemberResponse {
  return { id, name: `Osoba ${id}`, role: 'Obozny', color, workPlanId: 1 }
}

describe('nextFreeColor', () => {
  it('takes the first color nobody has', () => {
    expect(nextFreeColor([])).toBe('Red')
    expect(nextFreeColor([member(1, 'Red'), member(2, 'Amber')])).toBe('Orange')
  })

  it('starts again when all colors are taken', () => {
    const all: StaffColor[] = ['Red', 'Orange', 'Amber', 'Green', 'Teal', 'Blue', 'Violet', 'Pink']
    expect(nextFreeColor(all.map((color, index) => member(index + 1, color)))).toBe('Red')
  })
})

describe('responsibleName', () => {
  it('prefers the staff member over the typed name', () => {
    const byId = staffById([member(4, 'Teal')])
    const activity = { responsibleStaffId: 4, responsiblePerson: 'Przyboczny' } as ActivityResponse // only the two fields matter here
    expect(responsibleName(activity, byId)).toBe('Osoba 4')
    expect(responsibleName({ ...activity, responsibleStaffId: null }, byId)).toBe('Przyboczny')
  })
})
