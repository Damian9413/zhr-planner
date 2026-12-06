import { describe, expect, it } from 'vitest'
import { fileProblem } from './fileCheck'

function file(name: string, size: number) {
  return new File([new Uint8Array(size)], name)
}

describe('fileProblem', () => {
  it('accepts an allowed type up to 5 MB', () => {
    expect(fileProblem(file('plan.PDF', 1024), ['.pdf'], 'Dodaj plik PDF.')).toBeNull()
    expect(fileProblem(file('map.png', 5 * 1024 * 1024), ['.pdf', '.png'], 'Zły typ.')).toBeNull()
  })

  it('stops other types and too big files', () => {
    expect(fileProblem(file('plan.docx', 10), ['.pdf'], 'Dodaj plik PDF.')).toBe('Dodaj plik PDF.')
    expect(fileProblem(file('plan.pdf', 5 * 1024 * 1024 + 1), ['.pdf'], 'Dodaj plik PDF.')).toBe('Plik może mieć najwyżej 5 MB.')
  })
})
