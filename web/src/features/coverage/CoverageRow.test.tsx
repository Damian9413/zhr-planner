// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { CoverageRow } from './CoverageRow'

afterEach(cleanup)

// values as the api sends them: percent is capped at 100, covered from 10
const cases = [
  { weightSum: 0, percent: 0, isCovered: false },
  { weightSum: 9, percent: 90, isCovered: false },
  { weightSum: 10, percent: 100, isCovered: true },
  { weightSum: 14, percent: 100, isCovered: true },
]

describe('CoverageRow', () => {
  for (const item of cases) {
    it(`shows ${item.weightSum} points`, () => {
      render(
        <ul>
          <CoverageRow goal={{ goalId: 1, name: 'Samodzielność', category: 'Scouting', ...item }} />
        </ul>,
      )

      expect(screen.getByText(`${item.weightSum}/10`)).toBeTruthy()
      expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe(String(item.percent))
      expect(screen.getByText(item.isCovered ? 'Pokryty' : 'Niepokryty')).toBeTruthy()
    })
  }

  it('shows the description and the actions of the goal', () => {
    render(
      <ul>
        <CoverageRow
          goal={{ goalId: 1, name: 'Samodzielność', category: 'Scouting', weightSum: 4, percent: 40, isCovered: false }}
          description="Każdy sam rozpala ogień"
          actions={<button type="button">Edytuj</button>}
        />
      </ul>,
    )

    expect(screen.getByText('Każdy sam rozpala ogień')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Edytuj' })).toBeTruthy()
  })
})
