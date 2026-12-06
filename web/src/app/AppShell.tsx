import { Link, NavLink, Outlet } from 'react-router'
import { AppLogo } from '../components/AppLogo'
import { useMe } from '../features/account/api'
import { useTroops } from '../features/troop/api'
import { useWorkPlans } from '../features/workplans/api'
import { useAuth } from '../shared/auth/AuthContext'
import { userRoleLabel } from '../shared/format/labels'
import { Button } from '../shared/ui/Button'
import { buttonClass } from '../shared/ui/buttonClass'
import { Card } from '../shared/ui/Card'
import { cx } from '../shared/ui/cx'
import { ThemeToggle } from '../shared/ui/ThemeToggle'
import { navigation } from './navigation'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

function navClass({ isActive }: { isActive: boolean }) {
  return cx(
    'flex shrink-0 items-center justify-between gap-2.5 rounded-md border px-2.5 py-2 text-label-lg',
    focusRing,
    isActive ? 'border-primary/30 bg-primary/15 text-on-surface' : 'border-transparent text-on-surface-muted hover:bg-surface-card hover:text-on-surface',
  )
}

export function AppShell() {
  const { session, signOut } = useAuth()
  const plans = useWorkPlans().data ?? []
  const troops = useTroops().data ?? []
  const me = useMe().data

  if (!session) return null

  const ownTroop = troops.find((troop) => troop.id === session.troopId)
  const roleLabel = userRoleLabel[session.role]
  const changesCount = plans.filter((plan) => plan.status === 'ChangesRequest').length
  const menu = navigation[session.role]
  const name = me?.nickname ?? me?.displayName ?? session.email

  return (
    <div className="flex min-h-svh flex-col bg-surface text-on-surface">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-line bg-surface-subtle px-6">
        <Link to="/" className={cx('rounded-md', focusRing)}>
          <AppLogo variant="icon" />
        </Link>
        <div className="flex items-center gap-2">
          <span className="hidden text-body-md text-on-surface-muted sm:inline">
            {name} · {roleLabel}
          </span>
          <ThemeToggle />
          <Link to="/ustawienia" aria-label="Ustawienia" className={buttonClass('icon')}>
            <span className="material-symbols-outlined" aria-hidden="true">settings</span>
          </Link>
          <Button variant="icon" aria-label="Wyloguj się" onClick={signOut}>
            <span className="material-symbols-outlined" aria-hidden="true">logout</span>
          </Button>
        </div>
      </header>

      {menu.length > 1 && (
        <nav aria-label="Menu" className="flex gap-1 overflow-x-auto border-b border-line bg-surface-subtle px-4 py-2 lg:hidden">
          {menu.map((item) => (
            <NavLink key={item.to} to={item.to} className={navClass}>
              <span className="material-symbols-outlined text-primary" aria-hidden="true">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-line bg-surface-subtle p-4 lg:flex">
          <div className="flex flex-col gap-5">
            {ownTroop ? (
              <Link
                to={`/druzyna/${ownTroop.id}`}
                className={cx('flex items-center justify-between gap-2 rounded-md border border-line bg-surface-card px-3 py-2 hover:border-primary/40', focusRing)}
              >
                <span className="flex flex-col">
                  <span className="text-label-lg leading-tight">{ownTroop.shortName}</span>
                  <span className="text-label-sm text-on-surface-muted">{roleLabel}</span>
                </span>
                <span className="material-symbols-outlined text-on-surface-muted" aria-hidden="true">group</span>
              </Link>
            ) : (
              <Card className="px-3 py-2 text-label-lg">{roleLabel}</Card>
            )}

            <nav aria-label="Menu" className="flex flex-col gap-1">
              {menu.map((item) => (
                <NavLink key={item.to} to={item.to} className={navClass}>
                  <span className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-primary" aria-hidden="true">{item.icon}</span>
                    {item.label}
                  </span>
                  {item.showsPlanCount && <span className="font-mono text-mono-md tabular-nums">{plans.length}</span>}
                </NavLink>
              ))}
            </nav>
          </div>

          {changesCount > 0 && (
            <Card className="p-3 text-label-sm text-on-surface-muted">
              Do poprawy: <span className="text-on-surface tabular-nums">{changesCount}</span>
            </Card>
          )}
        </aside>

        <main className="flex min-w-0 flex-1 flex-col gap-6 p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
