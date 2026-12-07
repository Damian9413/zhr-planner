import { Link } from 'react-router'
import { Card } from '../../../shared/ui/Card'
import { usePlanContext } from '../../workplans/planContext'
import { useVersions } from '../api'
import { formatSentAt } from '../labels'

export function VersionsTab() {
  const { plan } = usePlanContext()
  const versions = useVersions(plan.id)
  const list = versions.data ?? []

  return (
    <>
      <p className="max-w-3xl text-body-md text-on-surface-muted">
        Każde wysłanie planu do komendy zapisuje jego wersję. Wersji nie da się zmienić ani usunąć. Otwórz wersję, żeby zobaczyć, co się zmieniło od tamtej pory.
      </p>

      {versions.isPending && <p className="text-body-md text-on-surface-muted">Ładowanie wersji…</p>}
      {versions.isError && <p className="text-body-md text-status-changes">Nie udało się pobrać wersji.</p>}
      {versions.isSuccess && list.length === 0 && (
        <Card className="p-6 text-body-md text-on-surface-muted">Plan nie był jeszcze wysłany do komendy. Wersja powstaje przy każdym wysłaniu.</Card>
      )}

      {list.length > 0 && (
        <Card className="max-w-3xl">
          <ul>
            {list.map((version, index) => (
              <li key={version.version} className="border-t border-line first:border-t-0">
                <Link
                  to={`/plany/${plan.id}/wersje/${version.version}`}
                  className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-surface-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
                >
                  <span className="flex flex-col">
                    <span className="text-body-md text-on-surface">
                      Wersja <span className="tabular-nums">{version.version}</span>
                      {index === 0 && <span className="text-label-sm text-on-surface-muted"> · najnowsza</span>}
                    </span>
                    <span className="text-label-sm text-on-surface-muted">
                      wysłał {version.createdByName} · <span className="tabular-nums">{formatSentAt(version.createdAt)}</span>
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-label-sm text-on-surface-muted">
                    Zmiany do teraz
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">chevron_right</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  )
}
