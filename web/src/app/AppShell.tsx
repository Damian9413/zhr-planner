import { Link, NavLink, Outlet } from 'react-router'
import { AppLogo } from '../components/AppLogo'
import { useTroops } from '../features/troop/api'
import { useWorkPlans } from '../features/workplans/api'
import { useAuth } from '../shared/auth/AuthContext'
import { userRoleLabel } from '../shared/format/labels'
import { navigation } from './navigation'

const iconButton =
  'flex size-9 items-center justify-center rounded-md border border-dark-border text-dark-on-surface hover:bg-dark-surface-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

export function AppShell() {
  const { session, signOut } = useAuth()
  const plans = useWorkPlans().data ?? []
  const troops = useTroops().data ?? []

  if (!session) return null

  const ownTroop = troops.find((troop) => troop.id === session.troopId)
  const roleLabel = userRoleLabel[session.role]
  const changesCount = plans.filter((plan) => plan.status === 'ChangesRequest').length

  return (
    <div className="flex min-h-svh flex-col bg-dark-surface text-dark-on-surface">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-dark-border bg-dark-surface-subtle px-6">
        <Link to="/" className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          <AppLogo variant="icon" />
        </Link>
        <div className="flex items-center gap-2">
          <span className="hidden text-body-md text-dark-on-surface-muted sm:inline">
            {session.email} · {roleLabel}
          </span>
          <Link to="/ustawienia" aria-label="Ustawienia" className={iconButton}>
            <span className="material-symbols-outlined" aria-hidden="true">settings</span>
          </Link>
          <button type="button" aria-label="Wyloguj się" onClick={signOut} className={iconButton}>
            <span className="material-symbols-outlined" aria-hidden="true">logout</span>
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-dark-border bg-dark-surface-subtle p-4 lg:flex">
          <div className="flex flex-col gap-5">
            {ownTroop ? (
              <Link
                to={`/druzyna/${ownTroop.id}`}
                className="flex items-center justify-between gap-2 rounded-md border border-dark-border bg-dark-surface-card px-3 py-2 hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span className="flex flex-col">
                  <span className="text-label-lg leading-tight">{ownTroop.shortName}</span>
                  <span className="text-label-sm text-dark-on-surface-muted">{roleLabel}</span>
                </span>
                <span className="material-symbols-outlined text-dark-on-surface-muted" aria-hidden="true">group</span>
              </Link>
            ) : (
              <p className="rounded-md border border-dark-border bg-dark-surface-card px-3 py-2 text-label-lg">{roleLabel}</p>
            )}

            <nav aria-label="Menu" className="flex flex-col gap-1">
              {navigation[session.role].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-md border px-2.5 py-2 text-label-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                      isActive
                        ? 'border-primary/30 bg-primary/20 text-dark-on-surface'
                        : 'border-transparent text-dark-on-surface-muted hover:bg-dark-surface-card hover:text-dark-on-surface'
                    }`
                  }
                >
                  <span className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-primary" aria-hidden="true">{item.icon}</span>
                    {item.label}
                  </span>
                  <span className="font-mono text-mono-md tabular-nums">{plans.length}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          {changesCount > 0 && (
            <p className="rounded-md border border-dark-border bg-dark-surface-card p-3 text-label-sm text-dark-on-surface-muted">
              Do poprawy: <span className="text-dark-on-surface tabular-nums">{changesCount}</span>
            </p>
          )}
        </aside>

        <main className="flex min-w-0 flex-1 flex-col gap-6 p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
