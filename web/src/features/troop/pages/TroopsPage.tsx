import { Link } from 'react-router'
import { buttonClass } from '../../../shared/ui/buttonClass'
import { Card } from '../../../shared/ui/Card'
import { usePanelParam } from '../../../shared/ui/usePanelParam'
import { useUsers } from '../../users/api'
import { useHufce, useTroops } from '../api'
import { TroopPanel } from '../components/TroopPanel'

export function TroopsPage() {
  const troops = useTroops()
  const hufce = useHufce().data ?? []
  const users = useUsers().data ?? []
  const panel = usePanelParam('druzyna')
  const list = troops.data ?? []

  return (
    <>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-display-lg">Drużyny</h1>
          <p className="mt-1 text-body-md text-on-surface-muted">Drużyny, które widzisz, i osoby z dostępem do ich planów.</p>
        </div>
        <Link to="?druzyna=nowa" className={buttonClass('primary')}>
          <span className="material-symbols-outlined" aria-hidden="true">add</span>
          Nowa drużyna
        </Link>
      </div>

      {troops.isPending && <p className="text-body-md text-on-surface-muted">Ładowanie drużyn…</p>}
      {troops.isError && <p className="text-body-md text-status-changes">Nie udało się pobrać drużyn.</p>}
      {troops.isSuccess && list.length === 0 && <Card className="p-6 text-body-md text-on-surface-muted">Nie ma jeszcze żadnej drużyny.</Card>}

      {list.length > 0 && (
        <Card>
          <ul>
            {list.map((troop) => {
              const people = users.filter((user) => user.troopId === troop.id)
              return (
                <li key={troop.id} className="flex flex-col gap-1 border-t border-line px-4 py-3 first:border-t-0 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                  <div className="min-w-0">
                    <p className="text-body-md text-on-surface">{troop.shortName}</p>
                    <p className="text-label-sm text-on-surface-muted">
                      {[troop.fullName, hufce.find((hufiec) => hufiec.id === troop.hufiecId)?.name].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  <p className="text-label-sm text-on-surface-muted sm:text-right">
                    {people.length === 0 ? 'Nikt nie ma jeszcze dostępu' : people.map((user) => user.nickname ?? user.displayName).join(', ')}
                  </p>
                </li>
              )
            })}
          </ul>
        </Card>
      )}

      {panel.value === 'nowa' && <TroopPanel hufce={hufce} onClose={panel.close} />}
    </>
  )
}
