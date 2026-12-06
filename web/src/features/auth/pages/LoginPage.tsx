import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { AppLogo } from '../../../components/AppLogo'
import { ApiError, apiClient } from '../../../shared/api/apiClient'
import type { LoginResponse } from '../../../shared/api/types'
import { useAuth } from '../../../shared/auth/AuthContext'

export function LoginPage() {
  const { session, signIn: saveLogin } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function signIn(nextEmail: string, nextPassword: string) {
    setError('')
    setPending(true)
    try {
      const result = await apiClient<LoginResponse>('/api/auth/login', {
        method: 'POST',
        body: { email: nextEmail, password: nextPassword },
      })
      saveLogin(result, nextEmail.trim().toLowerCase())
      navigate('/', { replace: true })
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setError('Nieprawidłowy e-mail lub hasło.')
        return
      }
      setError('API nie odpowiada.')
    } finally {
      setPending(false)
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    void signIn(email, password)
  }

  if (session) return <Navigate to="/" replace />

  return (
    <div className="grid min-h-svh grid-cols-1 bg-dark-surface font-body text-dark-on-surface lg:grid-cols-12">
      <aside className="relative hidden min-h-svh overflow-hidden lg:col-span-5 lg:block">
        <img
          src="/ognisko.jpg"
          alt="Ognisko w lesie"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </aside>

      <main className="flex items-center justify-center bg-dark-surface p-gutter-xl lg:col-span-7">
        <form onSubmit={handleSubmit} className="flex w-full max-w-[420px] flex-col gap-8">
          <AppLogo />
          <div className="flex flex-col gap-1.5">
            <h1 className="font-display text-headline-lg">Zaloguj się do ZHR Planner</h1>
            <p className="text-body-md text-dark-on-surface-muted">
              Harmonogram wyjazdów i raportowanie celów
            </p>
          </div>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-label-lg">
                Adres e-mail
              </label>
              <input
                id="email"
                type="email"
                value={email}
                placeholder="druzynowy@example.com"
                onChange={(event) => setEmail(event.target.value)}
                className="rounded-md border border-dark-border bg-dark-surface-card px-3.5 py-2.5 text-body-md text-dark-on-surface outline-none placeholder:text-dark-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="text-label-lg">
                Hasło
              </label>
              <div className="flex items-center rounded-md border border-dark-border bg-dark-surface-card focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  placeholder="hasło"
                  onChange={(event) => setPassword(event.target.value)}
                  className="min-w-0 flex-1 bg-transparent px-3.5 py-2.5 text-body-md text-dark-on-surface outline-none placeholder:text-dark-on-surface-muted"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="shrink-0 px-3.5 text-label-sm text-dark-on-surface-muted hover:text-dark-on-surface"
                >
                  {showPassword ? 'Ukryj' : 'Pokaż'}
                </button>
              </div>
            </div>
            {error !== '' && <p className="text-body-md text-status-changes">{error}</p>}
            <button
              type="submit"
              disabled={pending}
              className="mt-2 w-full rounded-md bg-primary px-4 py-3 text-label-lg text-on-primary hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
            >
              {pending ? 'Logowanie...' : 'Zaloguj się'}
            </button>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled
                className="flex cursor-not-allowed flex-col items-center rounded-md border border-dark-border py-2 text-label-sm text-dark-on-surface-muted"
              >
                Załóż konto
                <span className="text-label-sm font-normal">wkrótce</span>
              </button>
              <button
                type="button"
                disabled
                className="flex cursor-not-allowed flex-col items-center rounded-md border border-dark-border py-2 text-label-sm text-dark-on-surface-muted"
              >
                Resetuj hasło
                <span className="text-label-sm font-normal">wkrótce</span>
              </button>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-label-sm text-dark-on-surface-muted">
            <button type="button" disabled className="cursor-not-allowed">
              Polityka prywatności
            </button>
            <span aria-hidden="true">·</span>
            <button type="button" disabled className="cursor-not-allowed">
              RODO
            </button>
            <span aria-hidden="true">·</span>
            <button type="button" disabled className="cursor-not-allowed">
              Regulamin
            </button>
            <span>(wkrótce)</span>
          </div>
          {import.meta.env.DEV && (
            <div className="flex flex-col gap-2">
              <span className="text-center text-label-sm text-dark-on-surface-muted">Konta deweloperskie</span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => void signIn('druzynowy@example.com', 'dev-druzynowy')}
                  className="rounded-md border border-dark-border px-2 py-2 text-center text-label-sm text-dark-on-surface hover:border-dark-on-surface-muted disabled:opacity-60"
                >
                  Drużynowy
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => void signIn('komenda@example.com', 'dev-komenda')}
                  className="rounded-md border border-dark-border px-2 py-2 text-center text-label-sm text-dark-on-surface hover:border-dark-on-surface-muted disabled:opacity-60"
                >
                  Komenda hufca
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => void signIn('komendant@example.com', 'dev-komendant')}
                  className="rounded-md border border-dark-border px-2 py-2 text-center text-label-sm text-dark-on-surface hover:border-dark-on-surface-muted disabled:opacity-60"
                >
                  Komendant chorągwi
                </button>
              </div>
            </div>
          )}
        </form>
      </main>
    </div>
  )
}
