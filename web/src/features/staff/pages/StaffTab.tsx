import { useState } from 'react'
import { Link } from 'react-router'
import { formErrorText } from '../../../shared/api/formErrors'
import type { StaffMemberResponse } from '../../../shared/api/types'
import { staffRoleLabel, staffRoles } from '../../../shared/format/labels'
import { Button } from '../../../shared/ui/Button'
import { buttonClass } from '../../../shared/ui/buttonClass'
import { Card } from '../../../shared/ui/Card'
import { ConfirmDialog } from '../../../shared/ui/ConfirmDialog'
import { usePlanContext } from '../../workplans/planContext'
import { useDeleteStaff, useStaff } from '../api'

export function StaffTab() {
  const { plan, capabilities } = usePlanContext()
  const staff = useStaff(plan.id)
  const remove = useDeleteStaff(plan.id)
  const [toDelete, setToDelete] = useState<StaffMemberResponse | null>(null)
  const list = staff.data ?? []

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <p className="text-body-md text-on-surface-muted">Kadra to dorośli prowadzący zajęcia. Przypisujesz ich w karcie zajęć.</p>
        {capabilities.canEdit && (
          <Link to={`/plany/${plan.id}/kadra/nowy`} className={buttonClass('primary')}>
            <span className="material-symbols-outlined" aria-hidden="true">add</span>
            Dodaj osobę
          </Link>
        )}
      </div>

      {staff.isPending && <p className="text-body-md text-on-surface-muted">Ładowanie kadry…</p>}
      {staff.isSuccess && list.length === 0 && <Card className="p-6 text-body-md text-on-surface-muted">Ten plan nie ma jeszcze kadry.</Card>}

      {list.length > 0 && (
        <div className="grid gap-4 md:grid-cols-3">
          {staffRoles.map((role) => {
            const members = list.filter((member) => member.role === role)
            return (
              <Card key={role} className="flex flex-col">
                <h2 className="flex items-baseline justify-between border-b border-line px-4 py-3 text-label-lg">
                  {staffRoleLabel[role]}
                  <span className="text-label-sm text-on-surface-muted tabular-nums">{members.length}</span>
                </h2>
                {members.length === 0 ? (
                  <p className="px-4 py-3 text-label-sm text-on-surface-muted">Nikt.</p>
                ) : (
                  <ul>
                    {members.map((member) => (
                      <li key={member.id} className="flex items-center justify-between gap-2 border-t border-line px-4 py-2.5 first:border-t-0">
                        <span className="text-body-md text-on-surface">{member.name}</span>
                        {capabilities.canEdit && (
                          <span className="flex shrink-0 gap-0.5">
                            <Link to={`/plany/${plan.id}/kadra/${member.id}`} aria-label={`Edytuj: ${member.name}`} className={buttonClass('ghost')}>
                              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">edit</span>
                            </Link>
                            <Button variant="ghost" aria-label={`Usuń: ${member.name}`} onClick={() => setToDelete(member)}>
                              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>
                            </Button>
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            )
          })}
        </div>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title="Usunąć osobę z kadry?"
        confirmLabel="Usuń osobę"
        pending={remove.isPending}
        error={formErrorText(remove.error)}
        onCancel={() => {
          setToDelete(null)
          remove.reset()
        }}
        onConfirm={() => toDelete && remove.mutate(toDelete.id, { onSuccess: () => setToDelete(null) })}
      >
        <p className="text-body-md text-on-surface-muted">
          „{toDelete?.name}” zniknie z kadry. Zajęcia i punkty opisu zostaną, tylko bez tej osoby.
        </p>
      </ConfirmDialog>
    </>
  )
}
