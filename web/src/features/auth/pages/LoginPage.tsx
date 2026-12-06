import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { AppLogo } from '../../../components/AppLogo'
import { ApiError, apiClient } from '../../../shared/api/apiClient'
import type { LoginResponse } from '../../../shared/api/types'
import { useAuth } from '../../../shared/auth/AuthContext'
import { Button } from '../../../shared/ui/Button'
import { Input } from '../../../shared/ui/Input'

const devAccounts = [
  { label: 'Drużynowy', email: 'druzynowy@example.com', password: 'dev-druzynowy' },
  { label: 'Komenda hufca', email: 'komenda@example.com', password: 'dev-komenda' },
  { label: 'Komendant chorągwi', email: 'komendant@example.com', password: 'dev-komendant' },
]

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

  // the login keeps the dark look because the logo has light text
  return (
    <div data-theme="dark" className="grid min-h-svh grid-cols-1 bg-surface font-body text-on-surface lg:grid-cols-12">
      <aside className="relative hidden min-h-svh overflow-hidden lg:col-span-5 lg:block">
        <img src="/ognisko.jpg" alt="Ognisko w lesie" className="absolute inset-0 h-full w-full object-cover" />
      </aside>

      <main className="flex items-center justify-center bg-surface p-gutter-xl lg:col-span-7">
        <form onSubmit={handleSubmit} className="flex w-full max-w-[420px] flex-col gap-8">
          <AppLogo />
          <div className="flex flex-col gap-1.5">
            <h1 className="font-display text-headline-lg">Zaloguj się do ZHR Planner</h1>
            <p className="text-body-md text-on-surface-muted">Harmonogram wyjazdów i raportowanie celów</p>
          </div>

          <div className="flex flex-col gap-4">
            <Input
              id="email"
              label="Adres e-mail"
              type="email"
              value={email}
              placeholder="druzynowy@example.com"
              onChange={(event) => setEmail(event.target.value)}
            />
            <Input
              id="password"
              label="Hasło"
              type={showPassword ? 'text' : 'password'}
              value={password}
              placeholder="hasło"
              onChange={(event) => setPassword(event.target.value)}
              end={
                <Button variant="ghost" className="mr-1.5" onClick={() => setShowPassword((visible) => !visible)}>
                  {showPassword ? 'Ukryj' : 'Pokaż'}
                </Button>
              }
            />
            {error !== '' && <p className="text-body-md text-status-changes">{error}</p>}
            <Button type="submit" disabled={pending} className="mt-2 w-full py-3">
              {pending ? 'Logowanie...' : 'Zaloguj się'}
            </Button>
            <div className="grid grid-cols-2 gap-3">
              {['Załóż konto', 'Resetuj hasło'].map((label) => (
                <Button key={label} variant="secondary" disabled className="flex-col gap-0 py-2 text-on-surface-muted">
                  {label}
                  <span className="text-label-sm font-normal">wkrótce</span>
                </Button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-label-sm text-on-surface-muted">
            {['Polityka prywatności', 'RODO', 'Regulamin'].map((label, index) => (
              <span key={label} className="flex items-center gap-3">
                {index > 0 && <span aria-hidden="true">·</span>}
                <button type="button" disabled className="cursor-not-allowed">
                  {label}
                </button>
              </span>
            ))}
            <span>(wkrótce)</span>
          </div>

          {import.meta.env.DEV && (
            <div className="flex flex-col gap-2">
              <span className="text-center text-label-sm text-on-surface-muted">Konta deweloperskie</span>
              <div className="grid grid-cols-3 gap-2">
                {devAccounts.map((account) => (
                  <Button
                    key={account.email}
                    variant="secondary"
                    disabled={pending}
                    onClick={() => void signIn(account.email, account.password)}
                    className="px-2 py-2"
                  >
                    {account.label}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </form>
      </main>
    </div>
  )
}
