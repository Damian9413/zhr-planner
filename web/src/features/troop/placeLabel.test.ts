import { describe, expect, it } from 'vitest'
import { placeLabel } from './placeLabel'

const troops = [{ id: 1, shortName: '1 HDH Ogień', fullName: null, hufiecId: 7 }]
const hufce = [{ id: 7, name: 'Hufiec Warszawa' }]

describe('placeLabel', () => {
  it('names the troop, the hufiec or the whole region', () => {
    expect(placeLabel({ role: 'Druzynowy', troopId: 1, hufiecId: null }, troops, hufce)).toBe('1 HDH Ogień')
    expect(placeLabel({ role: 'KomendaHufca', troopId: null, hufiecId: 7 }, troops, hufce)).toBe('Hufiec Warszawa')
    expect(placeLabel({ role: 'KomendantChoragwi', troopId: null, hufiecId: null }, troops, hufce)).toBe('Cała chorągiew')
  })

  it('says when a new account still waits for a troop', () => {
    expect(placeLabel({ role: 'Druzynowy', troopId: null, hufiecId: null }, troops, hufce)).toBe('Bez drużyny')
  })
})
