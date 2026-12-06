import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 bg-dark-surface p-gutter-xl text-center text-dark-on-surface">
      <h1 className="font-display text-headline-lg">Nie ma takiej strony</h1>
      <p className="max-w-md text-body-md text-dark-on-surface-muted">
        Adres jest błędny albo strona została przeniesiona.
      </p>
      <Link
        to="/"
        className="rounded-md bg-primary px-4 py-2 text-label-lg text-on-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        Wróć do planów
      </Link>
    </main>
  )
}
