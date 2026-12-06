import { Link } from 'react-router'
import { buttonClass } from '../shared/ui/buttonClass'

export function NotFoundPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 bg-surface p-gutter-xl text-center text-on-surface">
      <h1 className="font-display text-headline-lg">Nie ma takiej strony</h1>
      <p className="max-w-md text-body-md text-on-surface-muted">Adres jest błędny albo strona została przeniesiona.</p>
      <Link to="/" className={buttonClass('primary')}>
        Wróć do planów
      </Link>
    </main>
  )
}
