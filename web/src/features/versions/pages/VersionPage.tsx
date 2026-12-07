import { Link, useParams, useSearchParams } from 'react-router'
import { ApiError } from '../../../shared/api/apiClient'
import { Card } from '../../../shared/ui/Card'
import { Select } from '../../../shared/ui/Input'
import { usePlanContext } from '../../workplans/planContext'
import { useVersion, useVersions, type VersionRef } from '../api'
import { DiffSummary } from '../components/DiffSummary'
import { VersionContent } from '../components/VersionContent'
import { diffSnapshots } from '../diffSnapshots'
import { formatSentAt } from '../labels'

const CURRENT = 'obecny'

function refLabel(ref: VersionRef) {
  return ref === 'current' ? 'obecnego planu' : `wersji ${ref}`
}

export function VersionPage() {
  const { plan } = usePlanContext()
  const version = Number(useParams().version)
  const [params, setParams] = useSearchParams()
  const compareNumber = Number(params.get('z'))
  // a broken ?z= in the address falls back to the current plan
  const compareTo: VersionRef = Number.isInteger(compareNumber) && compareNumber > 0 ? compareNumber : 'current'
  const compareParam = compareTo === 'current' ? CURRENT : String(compareTo)

  const versions = useVersions(plan.id).data ?? []
  const shown = useVersion(plan.id, version)
  const other = useVersion(plan.id, compareTo)
  const meta = versions.find((item) => item.version === version)

  function selectCompare(value: string) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value === CURRENT) next.delete('z')
        else next.set('z', value)
        return next
      },
      { replace: true },
    )
  }

  if (shown.isError) {
    const missing = shown.error instanceof ApiError && shown.error.status === 404
    return <Card className="p-6 text-body-md text-on-surface-muted">{missing ? 'Nie ma takiej wersji planu.' : 'Nie udało się pobrać wersji.'}</Card>
  }

  // the older side goes first, so the list always reads forward in time
  const olderFirst = compareTo !== 'current' && compareTo < version
  const from: VersionRef = olderFirst ? compareTo : version
  const to: VersionRef = olderFirst ? version : compareTo
  const before = olderFirst ? other.data : shown.data
  const after = olderFirst ? shown.data : other.data

  return (
    <>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1">
          <Link to={`/plany/${plan.id}/wersje`} className="inline-flex items-center gap-1 self-start text-label-sm text-on-surface-muted hover:text-on-surface">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
            Wszystkie wersje
          </Link>
          <h2 className="font-display text-headline-lg">
            Wersja <span className="tabular-nums">{version}</span>
          </h2>
          {meta && (
            <p className="text-body-md text-on-surface-muted">
              Wysłał {meta.createdByName} · <span className="tabular-nums">{formatSentAt(meta.createdAt)}</span>
            </p>
          )}
        </div>
        <div className="w-full sm:w-64">
          <Select id="compare-to" label="Porównaj z" value={compareParam} onChange={(event) => selectCompare(event.target.value)}>
            <option value={CURRENT}>Obecnym planem</option>
            {versions
              .filter((item) => item.version !== version)
              .map((item) => (
                <option key={item.version} value={item.version}>
                  Wersją {item.version}
                </option>
              ))}
          </Select>
        </div>
      </div>

      {(shown.isPending || other.isPending) && <p className="text-body-md text-on-surface-muted">Ładowanie wersji…</p>}
      {other.isError && <p className="text-body-md text-status-changes">Nie udało się pobrać drugiej strony porównania.</p>}

      {before && after && (
        <DiffSummary title={`Zmiany od ${refLabel(from)} do ${refLabel(to)}`} diff={diffSnapshots(before.content, after.content)} before={before.content} after={after.content} />
      )}

      {shown.data && (
        <section aria-labelledby="version-content" className="flex flex-col gap-3">
          <h2 id="version-content" className="font-display text-headline-md">
            Treść wersji {version}
          </h2>
          <VersionContent content={shown.data.content} />
        </section>
      )}
    </>
  )
}
