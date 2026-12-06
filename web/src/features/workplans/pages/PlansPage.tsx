import { useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { isWaitingForTroop } from '../../../shared/access/accountAccess'
import { canCreatePlan, planCapabilities } from '../../../shared/access/planAccess'
import { formErrorText } from '../../../shared/api/formErrors'
import { ApiError } from '../../../shared/api/apiClient'
import type { WorkPlanResponse, WorkPlanStatus, WorkPlanSummaryResponse } from '../../../shared/api/types'
import { useAuth } from '../../../shared/auth/AuthContext'
import { formatDateRange, tripTypeLabel } from '../../../shared/format/labels'
import { Button } from '../../../shared/ui/Button'
import { Card } from '../../../shared/ui/Card'
import { Chip } from '../../../shared/ui/Chip'
import { ConfirmDialog } from '../../../shared/ui/ConfirmDialog'
import { Input } from '../../../shared/ui/Input'
import { StatusBadge } from '../../../shared/ui/StatusBadge'
import { usePanelParam } from '../../../shared/ui/usePanelParam'
import { useTroops } from '../../troop/api'
import { useDeletePlan, useWorkPlanSummaries, useWorkPlans } from '../api'
import { PlanPanel } from '../components/PlanPanel'

const statusFilters: { id: WorkPlanStatus | null; label: string }[] = [
  { id: null, label: 'Wszystkie' },
  { id: 'Draft', label: 'W przygotowaniu' },
  { id: 'Submitted', label: 'W weryfikacji' },
  { id: 'ChangesRequest', label: 'Do poprawy' },
  { id: 'Approved', label: 'Zatwierdzone' },
]

// unknown status in the url means no filter
function readStatus(value: string | null) {
  return statusFilters.find((item) => item.id !== null && item.id === value)?.id ?? null
}

function CoverageCell({ planName, summary }: { planName: string; summary: WorkPlanSummaryResponse | undefined }) {
  if (!summary) return <span className="text-body-md text-on-surface-muted">Ładowanie…</span>
  if (summary.goalCount === 0) return <span className="text-body-md text-on-surface-muted">Brak celów</span>

  const percent = summary.coveredGoalPercent
  return (
    <div className="flex w-36 flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3 tabular-nums">
        <span className="text-body-md text-on-surface">
          {summary.coveredGoalCount}
          <span className="text-on-surface-muted"> z {summary.goalCount} celów</span>
        </span>
        <span className="text-label-sm text-on-surface-muted">{percent}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={`Pokrycie celów: ${planName}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-0.5 overflow-hidden bg-line"
      >
        <div className={percent === 100 ? 'h-full bg-status-approved' : 'h-full bg-on-surface'} style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

function MessageRow({ children }: { children: ReactNode }) {
  return (
    <tr>
      <td colSpan={6} className="px-4 py-10 text-center text-body-md text-on-surface-muted">
        {children}
      </td>
    </tr>
  )
}

export function PlansPage() {
  const { session } = useAuth()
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
  const panel = usePanelParam('plan')
  const editedPlan = plans.find((plan) => String(plan.id) === panel.value)
  const removePlan = useDeletePlan()
  const [toDelete, setToDelete] = useState<WorkPlanResponse | null>(null)
  const ownTroopId = session?.troopId ?? null
  const canCreate = session !== null && canCreatePlan(session.role) && ownTroopId !== null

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

  const troopFull = ownTroop?.fullName ?? ownTroop?.shortName ?? ''
  const loadError = plansQuery.error instanceof ApiError ? plansQuery.error.detail : ''

  // the troop sits in the token, so a new troop shows up only after the next login
  if (session && isWaitingForTroop(session)) {
    return (
      <Card className="flex max-w-2xl flex-col gap-2 p-6">
        <h1 className="font-display text-headline-lg">Czekasz na przypisanie do drużyny</h1>
        <p className="text-body-md text-on-surface-muted">
          Twoje konto już działa, ale hufcowy musi jeszcze przypisać cię do drużyny. Gdy to zrobi, wyloguj się i zaloguj ponownie, a zobaczysz plany swojej drużyny.
        </p>
      </Card>
    )
  }

  return (
    <>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-display-lg">Moje plany pracy</h1>
          {troopFull !== '' && <p className="mt-1 text-body-md text-on-surface-muted">{troopFull}</p>}
        </div>
        {canCreate && (
          <Button onClick={() => panel.open('nowy')}>
            <span className="material-symbols-outlined" aria-hidden="true">add</span>
            Nowy plan pracy
          </Button>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 rounded-md bg-surface-subtle p-1">
          {statusFilters.map((item) => (
            <Chip
              key={item.label}
              label={item.label}
              count={item.id === null ? plans.length : plans.filter((plan) => plan.status === item.id).length}
              active={filter === item.id}
              onClick={() => selectStatus(item.id)}
            />
          ))}
        </div>
        <div className="w-full sm:w-64">
          <Input
            id="plan-query"
            label="Filtruj po nazwie"
            hideLabel
            type="search"
            value={query}
            onChange={(event) => changeQuery(event.target.value)}
            placeholder="Filtruj po nazwie"
          />
        </div>
      </div>

      <Card className="relative overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-line bg-surface-subtle text-label-sm text-on-surface-muted">
              <th className="px-4 py-2.5 font-medium">Plan wyjazdu</th>
              <th className="px-4 py-2.5 font-medium">Forma i miejsce</th>
              <th className="px-4 py-2.5 font-medium">Termin</th>
              <th className="px-4 py-2.5 font-medium">Pokrycie celów</th>
              <th className="px-4 py-2.5 font-medium">Status</th>
              <th className="px-4 py-2.5 font-medium">
                <span className="sr-only">Akcje</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {plansQuery.isPending && <MessageRow>Ładowanie planów…</MessageRow>}
            {plansQuery.isError && !plansQuery.data && (
              <MessageRow>
                <p className="text-on-surface">Nie udało się pobrać planów.</p>
                {loadError !== '' && <p className="mt-1 text-label-sm">{loadError}</p>}
                <Button variant="secondary" className="mt-3" onClick={() => void plansQuery.refetch()}>
                  Spróbuj ponownie
                </Button>
              </MessageRow>
            )}
            {plansQuery.isSuccess && visible.length === 0 && (
              <MessageRow>{plans.length === 0 ? 'Nie ma jeszcze żadnego planu pracy.' : 'Żaden plan nie pasuje do filtra.'}</MessageRow>
            )}
            {visible.map((plan) => {
              const summary = summaryById.get(plan.id)
              const troopName = troopById.get(plan.troopId)?.shortName ?? 'Drużyna'
              const capabilities = session ? planCapabilities(session.role, plan.status) : null
              return (
                <tr key={plan.id} className="border-b border-line last:border-b-0 hover:bg-surface-subtle">
                  <td className="px-4 py-3.5">
                    <Link
                      to={`/plany/${plan.id}`}
                      className="block text-label-lg text-on-surface underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      {plan.name}
                    </Link>
                    <span className="text-label-sm text-on-surface-muted">
                      {troopName}
                      {summary && ` · zajęcia: ${summary.activityCount}`}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-body-md">
                    {tripTypeLabel[plan.tripType]}
                    {plan.location && <span className="text-on-surface-muted"> · {plan.location}</span>}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-body-md text-on-surface-muted tabular-nums">
                    {formatDateRange(plan.startDate, plan.endDate)}
                  </td>
                  <td className="px-4 py-3.5">
                    <CoverageCell planName={plan.name} summary={summary} />
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={plan.status} />
                  </td>
                  <td className="px-2 py-3.5">
                    <div className="flex justify-end gap-0.5">
                      {capabilities?.canEdit && (
                        <Button variant="ghost" aria-label={`Edytuj plan ${plan.name}`} title="Edytuj plan" onClick={() => panel.open(String(plan.id))}>
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">edit</span>
                        </Button>
                      )}
                      {capabilities?.canDelete && (
                        <Button variant="ghost" aria-label={`Usuń plan ${plan.name}`} title="Usuń plan" onClick={() => setToDelete(plan)}>
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Card>
      {canCreate && ownTroopId !== null && panel.value === 'nowy' && <PlanPanel troopId={ownTroopId} onClose={panel.close} />}
      {editedPlan && session && planCapabilities(session.role, editedPlan.status).canEdit && (
        <PlanPanel
          key={editedPlan.id}
          plan={editedPlan}
          troopId={editedPlan.troopId}
          canDelete={planCapabilities(session.role, editedPlan.status).canDelete}
          onClose={panel.close}
        />
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title="Usunąć plan?"
        confirmLabel="Usuń plan"
        confirmTwice
        pending={removePlan.isPending}
        error={formErrorText(removePlan.error)}
        onCancel={() => {
          setToDelete(null)
          removePlan.reset()
        }}
        onConfirm={() => toDelete && removePlan.mutate(toDelete.id, { onSuccess: () => setToDelete(null) })}
      >
        <p className="text-body-md text-on-surface-muted">
          „{toDelete?.name}” zniknie razem z zajęciami, celami, zastępami, kadrą, zadaniami i notatkami.
        </p>
      </ConfirmDialog>
    </>
  )
}
