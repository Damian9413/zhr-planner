import { useState, type FormEvent, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { AppLogo } from '../../../components/AppLogo'
import { canCreatePlan } from '../../../shared/access/planAccess'
import { ApiError } from '../../../shared/api/apiClient'
import type { WorkPlanStatus, WorkPlanSummaryResponse } from '../../../shared/api/types'
import { useAuth } from '../../../shared/auth/AuthContext'
import { formatDateRange, tripTypeLabel, userRoleLabel, workPlanStatusLabel } from '../../../shared/format/labels'
import { useTroops } from '../../troop/api'
import { useWorkPlanSummaries, useWorkPlans } from '../api'

type TroopRole = 'leader' | 'deputy' | 'patrol' | 'scout'

type Member = {
  id: number
  name: string
  role: TroopRole
}

const roleLabel: Record<TroopRole, string> = {
  leader: 'Drużynowy',
  deputy: 'Przyboczny',
  patrol: 'Zastępowy',
  scout: 'Druh',
}

const statusFilters: { id: WorkPlanStatus | null; label: string }[] = [
  { id: null, label: 'Wszystkie' },
  { id: 'Draft', label: 'W przygotowaniu' },
  { id: 'Submitted', label: 'W weryfikacji' },
  { id: 'ChangesRequest', label: 'Do poprawy' },
  { id: 'Approved', label: 'Zatwierdzone' },
]

const statusMark: Record<WorkPlanStatus, string> = {
  Draft: 'bg-status-draft',
  Submitted: 'bg-status-review',
  ChangesRequest: 'bg-status-changes',
  Approved: 'bg-status-approved',
}

// unknown status in the url means no filter
function readStatus(value: string | null) {
  return statusFilters.find((item) => item.id !== null && item.id === value)?.id ?? null
}

function CoverageCell({ planName, summary }: { planName: string; summary: WorkPlanSummaryResponse | undefined }) {
  if (!summary) return <span className="text-body-md text-dark-on-surface-muted">Ładowanie…</span>
  if (summary.goalCount === 0) return <span className="text-body-md text-dark-on-surface-muted">Brak celów</span>

  const percent = summary.coveredGoalPercent
  return (
    <div className="flex w-36 flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3 tabular-nums">
        <span className="text-body-md text-dark-on-surface">
          {summary.coveredGoalCount}
          <span className="text-dark-on-surface-muted"> z {summary.goalCount} celów</span>
        </span>
        <span className="text-label-sm text-dark-on-surface-muted">{percent}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={`Pokrycie celów: ${planName}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-0.5 overflow-hidden bg-dark-border"
      >
        <div
          className={percent === 100 ? 'h-full bg-status-approved' : 'h-full bg-dark-on-surface'}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}

type Panel = 'settings' | 'troop' | null

function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div
        role="dialog"
        className="w-full max-w-md rounded-lg border border-dark-border bg-dark-surface-card p-5"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-headline-md">{title}</h2>
          <button type="button" aria-label="Zamknij" onClick={onClose} className="text-dark-on-surface-muted">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function PlansPage() {
  const { session, signOut } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const filter = readStatus(searchParams.get('status'))
  const query = searchParams.get('q') ?? ''

  const plansQuery = useWorkPlans()
  const troopsQuery = useTroops()
  const plans = plansQuery.data ?? []
  const summaries = useWorkPlanSummaries(plans.map((plan) => plan.id))
  const summaryById = new Map(summaries.flatMap((result) => (result.data ? [[result.data.id, result.data]] : [])))
  const troopById = new Map((troopsQuery.data ?? []).map((troop) => [troop.id, troop]))
  const ownTroop = session?.troopId ? troopById.get(session.troopId) : undefined
  const changesCount = plans.filter((plan) => plan.status === 'ChangesRequest').length

  const [panel, setPanel] = useState<Panel>(null)
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const [passwordError, setPasswordError] = useState('')
  const [members, setMembers] = useState<Member[]>([
    { id: 1, name: 'druzynowy@example.com', role: 'leader' },
  ])
  const [memberName, setMemberName] = useState('')
  const [memberRole, setMemberRole] = useState<TroopRole>('scout')

  function addMember(event: FormEvent) {
    event.preventDefault()
    const name = memberName.trim()
    if (name === '') return
    setMembers((current) => [...current, { id: current.length + 1, name, role: memberRole }])
    setMemberName('')
    setMemberRole('scout')
  }

  function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const next = String(data.get('next') ?? '')
    const again = String(data.get('again') ?? '')
    if (next.length < 8 || next !== again) {
      setPasswordError('Nowe hasło ma mieć co najmniej 8 znaków i musi się zgadzać.')
      return
    }
    setPasswordError('')
    event.currentTarget.reset()
  }

  // each status click is a new history entry
  function selectStatus(status: WorkPlanStatus | null) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      if (status) next.set('status', status)
      else next.delete('status')
      return next
    })
  }

  // typing replaces the entry so back still works
  function changeQuery(value: string) {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value) next.set('q', value)
        else next.delete('q')
        return next
      },
      { replace: true },
    )
  }

  const visible = plans.filter((plan) => {
    const matchesStatus = filter === null || plan.status === filter
    const matchesQuery = plan.name.toLowerCase().includes(query.trim().toLowerCase())
    return matchesStatus && matchesQuery
  })

  const troopShort = ownTroop?.shortName ?? (session ? userRoleLabel[session.role] : '')
  const troopFull = ownTroop?.fullName ?? ownTroop?.shortName ?? ''
  const loadError = plansQuery.error instanceof ApiError ? plansQuery.error.detail : ''

  return (
    <div className="flex min-h-svh flex-col bg-dark-surface text-dark-on-surface">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-dark-border bg-dark-surface-subtle px-6">
        <AppLogo />
        <div className="flex items-center gap-2">
          <span className="hidden text-body-md text-dark-on-surface-muted sm:inline">
            {session?.email}
          </span>
          <button
            type="button"
            aria-label="Ustawienia"
            onClick={() => setPanel('settings')}
            className="flex size-9 items-center justify-center rounded-md border border-dark-border text-dark-on-surface hover:bg-dark-surface-card"
          >
            <span className="material-symbols-outlined">settings</span>
          </button>
          <button
            type="button"
            aria-label="Wyloguj się"
            onClick={signOut}
            className="flex size-9 items-center justify-center rounded-md border border-dark-border text-dark-on-surface hover:bg-dark-surface-card"
          >
            <span className="material-symbols-outlined">logout</span>
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-dark-border bg-dark-surface-subtle p-4 lg:flex">
          <div className="flex flex-col gap-5">
            <button
              type="button"
              onClick={() => setPanel('troop')}
              className="flex items-center justify-between gap-2 rounded-md border border-dark-border bg-dark-surface-card px-3 py-2 text-left hover:border-primary/40"
            >
              <span className="flex items-center gap-2.5">
                <span className="flex flex-col">
                  <span className="text-label-lg leading-tight">{troopShort}</span>
                  <span className="text-label-sm text-dark-on-surface-muted">
                    {session ? userRoleLabel[session.role] : ''}
                  </span>
                </span>
              </span>
              <span className="material-symbols-outlined text-dark-on-surface-muted">group</span>
            </button>
            <nav className="flex flex-col gap-1">
              <span className="px-2.5 pb-1 text-label-sm tracking-wider text-dark-on-surface-muted uppercase">
                Planowanie
              </span>
              <span className="flex items-center justify-between rounded-md border border-primary/30 bg-primary/20 px-2.5 py-2 text-label-lg">
                <span className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-primary">folder_open</span>
                  Moje plany
                </span>
                <span className="font-mono text-mono-md tabular-nums">{plans.length}</span>
              </span>
            </nav>
          </div>
          {changesCount > 0 && (
            <p className="rounded-md border border-dark-border bg-dark-surface-card p-3 text-label-sm text-dark-on-surface-muted">
              Do poprawy: <span className="text-dark-on-surface tabular-nums">{changesCount}</span>
            </p>
          )}
        </aside>

        <main className="flex flex-1 flex-col gap-6 p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="font-display text-display-lg">Moje plany pracy</h1>
              {troopFull !== '' && <p className="mt-1 text-body-md text-dark-on-surface-muted">{troopFull}</p>}
            </div>
            {session && canCreatePlan(session.role) && (
              <button
                type="button"
                disabled
                title="Formularz planu jeszcze niepodłączony"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-label-lg text-on-primary disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="material-symbols-outlined" aria-hidden="true">add</span>
                Nowy plan pracy
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1 rounded-md bg-dark-surface-subtle p-1">
              {statusFilters.map((item) => {
                const count =
                  item.id === null ? plans.length : plans.filter((plan) => plan.status === item.id).length
                const active = filter === item.id
                return (
                  <button
                    key={item.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => selectStatus(item.id)}
                    className={
                      active
                        ? 'inline-flex items-center gap-1.5 rounded-sm border border-dark-border bg-dark-surface px-2.5 py-1 text-label-sm text-dark-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
                        : 'inline-flex items-center gap-1.5 rounded-sm border border-transparent px-2.5 py-1 text-label-sm text-dark-on-surface-muted hover:text-dark-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
                    }
                  >
                    {item.label}
                    <span className="font-mono text-mono-md tabular-nums">{count}</span>
                  </button>
                )
              })}
            </div>
            <label htmlFor="plan-query" className="sr-only">
              Filtruj po nazwie
            </label>
            <input
              id="plan-query"
              type="search"
              value={query}
              onChange={(event) => changeQuery(event.target.value)}
              placeholder="Filtruj po nazwie"
              className="w-full rounded-md border border-dark-border bg-dark-surface-card px-3 py-1.5 text-body-md outline-none placeholder:text-dark-on-surface-muted focus:border-primary sm:w-64"
            />
          </div>

          <div className="overflow-x-auto rounded-lg border border-dark-border bg-dark-surface-card">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-dark-border bg-dark-surface-subtle text-label-sm text-dark-on-surface-muted">
                  <th className="px-4 py-2.5 font-medium">Plan wyjazdu</th>
                  <th className="px-4 py-2.5 font-medium">Forma i miejsce</th>
                  <th className="px-4 py-2.5 font-medium">Termin</th>
                  <th className="px-4 py-2.5 font-medium">Pokrycie celów</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {plansQuery.isPending && (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-body-md text-dark-on-surface-muted">
                      Ładowanie planów…
                    </td>
                  </tr>
                )}
                {plansQuery.isError && (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center">
                      <p className="text-body-md text-dark-on-surface">Nie udało się pobrać planów.</p>
                      {loadError !== '' && <p className="mt-1 text-label-sm text-dark-on-surface-muted">{loadError}</p>}
                      <button
                        type="button"
                        onClick={() => void plansQuery.refetch()}
                        className="mt-3 rounded-md border border-dark-border px-3 py-1.5 text-label-sm text-dark-on-surface hover:border-dark-on-surface-muted"
                      >
                        Spróbuj ponownie
                      </button>
                    </td>
                  </tr>
                )}
                {plansQuery.isSuccess && visible.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-body-md text-dark-on-surface-muted">
                      {plans.length === 0 ? 'Nie ma jeszcze żadnego planu pracy.' : 'Żaden plan nie pasuje do filtra.'}
                    </td>
                  </tr>
                )}
                {visible.map((plan) => {
                  const summary = summaryById.get(plan.id)
                  const troopName = troopById.get(plan.troopId)?.shortName ?? 'Drużyna'
                  return (
                    <tr key={plan.id} className="border-b border-dark-border last:border-b-0">
                      <td className="px-4 py-3.5">
                        <span className="block text-label-lg">{plan.name}</span>
                        <span className="text-label-sm text-dark-on-surface-muted">
                          {troopName}
                          {summary && ` · zajęcia: ${summary.activityCount}`}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-body-md">
                        {tripTypeLabel[plan.tripType]}
                        {plan.location && <span className="text-dark-on-surface-muted"> · {plan.location}</span>}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-body-md text-dark-on-surface-muted tabular-nums">
                        {formatDateRange(plan.startDate, plan.endDate)}
                      </td>
                      <td className="px-4 py-3.5">
                        <CoverageCell planName={plan.name} summary={summary} />
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm border border-dark-border bg-dark-surface px-2 py-1 text-label-sm text-dark-on-surface">
                          <span className={`size-1.5 shrink-0 rounded-[2px] ${statusMark[plan.status]}`} aria-hidden="true" />
                          {workPlanStatusLabel[plan.status]}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </main>
      </div>

      {panel === 'settings' && (
        <Dialog title="Ustawienia" onClose={() => setPanel(null)}>
          <div className="flex flex-col gap-5">
            <label className="flex cursor-pointer items-center gap-3 rounded-md border border-dashed border-dark-border px-3 py-3 text-body-md text-dark-on-surface-muted">
              {photoUrl ? (
                <img src={photoUrl} alt="Podgląd zdjęcia" className="size-12 rounded-full object-cover" />
              ) : (
                <span className="material-symbols-outlined">photo_camera</span>
              )}
              Zdjęcie profilowe
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (!file) return
                  setPhotoUrl(URL.createObjectURL(file))
                }}
              />
            </label>
            <form onSubmit={savePassword} className="flex flex-col gap-3">
              <p className="text-label-lg">Zmień hasło</p>
              <label className="flex flex-col gap-1 text-label-sm text-dark-on-surface-muted">
                Obecne hasło
                <input name="current" type="password" className="rounded-md border border-dark-border bg-dark-surface px-3 py-2 text-body-md text-dark-on-surface" />
              </label>
              <label className="flex flex-col gap-1 text-label-sm text-dark-on-surface-muted">
                Nowe hasło
                <input name="next" type="password" className="rounded-md border border-dark-border bg-dark-surface px-3 py-2 text-body-md text-dark-on-surface" />
              </label>
              <label className="flex flex-col gap-1 text-label-sm text-dark-on-surface-muted">
                Powtórz nowe hasło
                <input name="again" type="password" className="rounded-md border border-dark-border bg-dark-surface px-3 py-2 text-body-md text-dark-on-surface" />
              </label>
              {passwordError !== '' && <p className="text-label-sm text-status-changes">{passwordError}</p>}
              <p className="text-label-sm text-dark-on-surface-muted">Hasła jeszcze nie zapisujemy w bazie.</p>
              <button type="submit" className="rounded-md bg-primary px-4 py-2 text-label-lg text-on-primary">
                Zapisz
              </button>
            </form>
          </div>
        </Dialog>
      )}

      {panel === 'troop' && (
        <Dialog title={troopFull} onClose={() => setPanel(null)}>
          <ul className="mb-4 flex flex-col gap-2">
            {members.map((member) => (
              <li key={member.id} className="flex items-center justify-between gap-3 rounded-md border border-dark-border px-3 py-2">
                <span className="text-body-md">{member.name}</span>
                <span className="text-label-sm text-dark-on-surface-muted">{roleLabel[member.role]}</span>
              </li>
            ))}
          </ul>
          <form onSubmit={addMember} className="flex flex-col gap-3">
            <label className="flex flex-col gap-1 text-label-sm text-dark-on-surface-muted">
              Uczestnik
              <input
                value={memberName}
                onChange={(event) => setMemberName(event.target.value)}
                placeholder="Imię albo mail"
                className="rounded-md border border-dark-border bg-dark-surface px-3 py-2 text-body-md text-dark-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1 text-label-sm text-dark-on-surface-muted">
              Rola
              <select
                value={memberRole}
                onChange={(event) => setMemberRole(event.target.value as TroopRole)}
                className="rounded-md border border-dark-border bg-dark-surface px-3 py-2 text-body-md text-dark-on-surface"
              >
                <option value="leader">Drużynowy</option>
                <option value="deputy">Przyboczny</option>
                <option value="patrol">Zastępowy</option>
                <option value="scout">Druh</option>
              </select>
            </label>
            <button type="submit" className="rounded-md bg-primary px-4 py-2 text-label-lg text-on-primary">
              Dodaj uczestnika
            </button>
          </form>
        </Dialog>
      )}
    </div>
  )
}
