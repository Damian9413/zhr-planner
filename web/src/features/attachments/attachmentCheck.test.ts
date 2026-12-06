import { describe, expect, it } from 'vitest'
import { attachmentProblem } from './attachmentCheck'

function file(name: string, size: number) {
  return new File([new Uint8Array(size)], name)
}

describe('attachmentProblem', () => {
  it('accepts a pdf up to 5 MB', () => {
    expect(attachmentProblem(file('plan.PDF', 1024))).toBeNull()
    expect(attachmentProblem(file('plan.pdf', 5 * 1024 * 1024))).toBeNull()
  })

  it('stops other files and too big files', () => {
    expect(attachmentProblem(file('plan.docx', 10))).toBe('Dodaj plik PDF.')
    expect(attachmentProblem(file('plan.pdf', 5 * 1024 * 1024 + 1))).toBe('Plik może mieć najwyżej 5 MB.')
  })
})
