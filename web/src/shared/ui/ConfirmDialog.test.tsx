// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ConfirmDialog } from './ConfirmDialog'

afterEach(cleanup)

function renderDialog(onCancel = vi.fn()) {
  render(
    <ConfirmDialog open title="Usunąć plan?" confirmLabel="Usuń" onConfirm={vi.fn()} onCancel={onCancel}>
      <p>Tego nie da się cofnąć.</p>
    </ConfirmDialog>,
  )
  return onCancel
}

describe('ConfirmDialog', () => {
  it('moves focus into the dialog when it opens', () => {
    renderDialog()
    expect(screen.getByRole('dialog').contains(document.activeElement)).toBe(true)
  })

  it('closes on escape', async () => {
    const onCancel = renderDialog()
    await userEvent.keyboard('{Escape}')
    expect(onCancel).toHaveBeenCalledOnce()
  })

  it('keeps tab inside the dialog', async () => {
    renderDialog()
    const cancel = screen.getByRole('button', { name: 'Anuluj' })
    const confirm = screen.getByRole('button', { name: 'Usuń' })

    expect(document.activeElement).toBe(cancel)
    await userEvent.tab()
    expect(document.activeElement).toBe(confirm)
    await userEvent.tab()
    expect(document.activeElement).toBe(cancel)
  })

  it('asks twice before a delete and confirms only after the second click', async () => {
    const onConfirm = vi.fn()
    render(<ConfirmDialog open confirmTwice title="Usunąć zastęp?" confirmLabel="Usuń zastęp" onConfirm={onConfirm} onCancel={vi.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: 'Usuń zastęp' }))
    expect(onConfirm).not.toHaveBeenCalled()
    expect(screen.getByRole('heading', { name: 'Na pewno?' })).toBeTruthy()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Anuluj' }))

    await userEvent.click(screen.getByRole('button', { name: 'Tak, usuń na zawsze' }))
    expect(onConfirm).toHaveBeenCalledOnce()
  })
})
