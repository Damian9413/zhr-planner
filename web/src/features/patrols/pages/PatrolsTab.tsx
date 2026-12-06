import { useState } from 'react'
import { Link } from 'react-router'
import { formErrorText } from '../../../shared/api/formErrors'
import type { PatrolResponse } from '../../../shared/api/types'
import { Button } from '../../../shared/ui/Button'
import { buttonClass } from '../../../shared/ui/buttonClass'
import { Card } from '../../../shared/ui/Card'
import { ConfirmDialog } from '../../../shared/ui/ConfirmDialog'
import { panelItem, usePanelParam } from '../../../shared/ui/usePanelParam'
import { usePlanContext } from '../../workplans/planContext'
import { useDeletePatrol, usePatrols } from '../api'
import { PatrolPanel } from '../components/PatrolPanel'

export function PatrolsTab() {
  const { plan, capabilities } = usePlanContext()
  const patrols = usePatrols(plan.id)
  const remove = useDeletePatrol(plan.id)
  const [toDelete, setToDelete] = useState<PatrolResponse | null>(null)
  const list = patrols.data ?? []
  const total = list.reduce((sum, patrol) => sum + patrol.memberCount, 0)
  const panel = usePanelParam('zastep')
  const editing = panelItem(panel.value, list)

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <p className="text-body-md text-on-surface-muted">Zastępy mają nazwę, liczbę osób i zastępowego (imię albo pseudonim), bez nazwisk.</p>
        {capabilities.canEdit && (
          <Link to="?zastep=nowy" className={buttonClass('primary')}>
            <span className="material-symbols-outlined" aria-hidden="true">add</span>
            Dodaj zastęp
          </Link>
        )}
      </div>

      {patrols.isPending && <p className="text-body-md text-on-surface-muted">Ładowanie zastępów…</p>}
      {patrols.isSuccess && list.length === 0 && <Card className="p-6 text-body-md text-on-surface-muted">Ten plan nie ma jeszcze zastępów.</Card>}

      {list.length > 0 && (
        <Card>
          <ul>
            {list.map((patrol) => (
              <li key={patrol.id} className="flex items-start justify-between gap-4 border-t border-line px-4 py-3 first:border-t-0">
                <div>
                  <p className="text-body-md text-on-surface">
                    {patrol.name} <span className="text-on-surface-muted tabular-nums">· {patrol.memberCount} os.</span>
                    {patrol.leaderName && <span className="text-on-surface-muted"> · zastępowy: {patrol.leaderName}</span>}
                  </p>
                  {patrol.notes && <p className="mt-0.5 text-label-sm text-on-surface-muted">{patrol.notes}</p>}
                </div>
                {capabilities.canEdit && (
                  <div className="flex shrink-0 gap-1">
                    <Link to={`?zastep=${patrol.id}`} className={buttonClass('ghost')}>
                      Edytuj
                    </Link>
                    <Button variant="ghost" onClick={() => setToDelete(patrol)}>
                      Usuń
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <p className="border-t border-line px-4 py-3 text-label-sm text-on-surface-muted">
            Razem: <span className="text-on-surface tabular-nums">{total}</span> os.
          </p>
        </Card>
      )}

      {capabilities.canEdit && editing.isOpen && <PatrolPanel key={panel.value} planId={plan.id} patrol={editing.item} onClose={panel.close} />}

      <ConfirmDialog
        open={toDelete !== null}
        title="Usunąć zastęp?"
        confirmLabel="Usuń zastęp"
        confirmTwice
        pending={remove.isPending}
        error={formErrorText(remove.error)}
        onCancel={() => {
          setToDelete(null)
          remove.reset()
        }}
        onConfirm={() => toDelete && remove.mutate(toDelete.id, { onSuccess: () => setToDelete(null) })}
      >
        <p className="text-body-md text-on-surface-muted">„{toDelete?.name}” zniknie z planu.</p>
      </ConfirmDialog>
    </>
  )
}
