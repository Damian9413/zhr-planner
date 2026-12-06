import { useState, type FormEvent, type ReactNode } from 'react'
import { AppLogo } from '../../../components/AppLogo'
import { useAuth } from '../../../shared/auth/AuthContext'

const troopShort = '1 HDH Ogień'
const troopFull = '1 Hrubieszowska Drużyna Harcerzy Ogień'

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

type PlanStatus = 'draft' | 'submitted' | 'changes' | 'approved'

type Plan = {
  name: string
  meta: string
  form: string
  dates: string
  covered: number
  total: number
  status: PlanStatus
}

const plans: Plan[] = [
  {
    name: 'Zimowisko 2027',
    meta: '1 HDH Ogień · 14 zajęć',
    form: 'Zimowisko · Poronin',
    dates: '15–22.01.2027',
    covered: 4,
    total: 6,
    status: 'submitted',
  },
  {
    name: 'Obóz letni „Bieszczady”',
    meta: '1 HDH Ogień · 18 zajęć',
    form: 'Obóz · Cisowiec',
    dates: '04–21.07.2027',
    covered: 4,
    total: 8,
    status: 'draft',
  },
  {
    name: 'Biwak wiosenny',
    meta: '1 HDH Ogień · 8 zajęć',
    form: 'Biwak · Dolina Będkowska',
    dates: '17–19.04.2027',
    covered: 2,
    total: 4,
    status: 'changes',
  },
  {
    name: 'Wyprawa w Tatry Zachodnie',
    meta: '1 HDH Ogień · 12 zajęć',
    form: 'Wyprawa · Chochołowska',
    dates: '10–14.09.2026',
    covered: 5,
    total: 5,
    status: 'approved',
  },
]

const filters: { id: 'all' | PlanStatus; label: string }[] = [
  { id: 'all', label: 'Wszystkie' },
  { id: 'draft', label: 'W przygotowaniu' },
  { id: 'submitted', label: 'W weryfikacji' },
  { id: 'changes', label: 'Do poprawy' },
  { id: 'approved', label: 'Zatwierdzone' },
]

const statusLabel: Record<PlanStatus, string> = {
  draft: 'W przygotowaniu',
  submitted: 'Przesłany do weryfikacji',
  changes: 'Do poprawy',
  approved: 'Zatwierdzony',
}

const statusMark: Record<PlanStatus, string> = {
  draft: 'bg-status-draft',
  submitted: 'bg-status-review',
  changes: 'bg-status-changes',
  approved: 'bg-status-approved',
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
  const [filter, setFilter] = useState<'all' | PlanStatus>('all')
  const [query, setQuery] = useState('')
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

  const visible = plans.filter((plan) => {
    const matchesStatus = filter === 'all' || plan.status === filter
    const matchesQuery = plan.name.toLowerCase().includes(query.toLowerCase())
    return matchesStatus && matchesQuery
  })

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
                <span className="flex size-6 shrink-0 items-center justify-center rounded bg-primary font-mono text-label-sm text-on-primary">
                  1H
                </span>
                <span className="flex flex-col">
                  <span className="text-label-lg leading-tight">{troopShort}</span>
                  <span className="text-label-sm text-dark-on-surface-muted">Drużynowy</span>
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
                <span className="font-mono text-mono-md">{plans.length}</span>
              </span>
            </nav>
          </div>
          <p className="rounded-md border border-dark-border bg-dark-surface-card p-3 text-label-sm text-dark-on-surface-muted">
            1 plan wymaga poprawek
          </p>
        </aside>

        <main className="flex flex-1 flex-col gap-6 p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-label-sm text-dark-on-surface-muted">{troopFull}</p>
              <h1 className="font-display text-display-lg">Moje plany pracy</h1>
            </div>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-label-lg text-on-primary"
            >
              <span className="material-symbols-outlined">add</span>
              Nowy plan pracy
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1 rounded-md bg-dark-surface-subtle p-1">
              {filters.map((item) => {
                const count =
                  item.id === 'all' ? plans.length : plans.filter((plan) => plan.status === item.id).length
                const active = filter === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(item.id)}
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
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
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
                {visible.map((plan) => {
                  const percent = Math.min(Math.round((plan.covered / plan.total) * 100), 100)
                  return (
                    <tr key={plan.name} className="border-b border-dark-border last:border-b-0">
                      <td className="px-4 py-3.5">
                        <span className="block text-label-lg">{plan.name}</span>
                        <span className="text-label-sm text-dark-on-surface-muted">{plan.meta}</span>
                      </td>
                      <td className="px-4 py-3.5 text-body-md">{plan.form}</td>
                      <td className="px-4 py-3.5 font-mono text-mono-md text-dark-on-surface-muted">{plan.dates}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex w-36 flex-col gap-1.5">
                          <div className="flex items-baseline justify-between gap-3 tabular-nums">
                            <span className="text-body-md text-dark-on-surface">
                              {plan.covered}
                              <span className="text-dark-on-surface-muted"> z {plan.total} celów</span>
                            </span>
                            <span className="text-label-sm text-dark-on-surface-muted">{percent}%</span>
                          </div>
                          <div
                            role="progressbar"
                            aria-label={`Pokrycie celów: ${plan.name}`}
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
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm border border-dark-border bg-dark-surface px-2 py-1 text-label-sm text-dark-on-surface">
                          <span className={`size-1.5 shrink-0 rounded-[2px] ${statusMark[plan.status]}`} aria-hidden="true" />
                          {statusLabel[plan.status]}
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
