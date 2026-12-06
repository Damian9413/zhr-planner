import type { GoalCoverageResponse, GoalResponse } from '../../../shared/api/types'
import { goalCategoryLabel } from '../../../shared/format/labels'
import { SidePanel } from '../../../shared/ui/SidePanel'
import { CoverageRow } from '../../coverage/CoverageRow'

type GoalDetailsPanelProps = {
  goal: GoalResponse
  coverage?: GoalCoverageResponse
  onClose: () => void
}

// the read only card of a goal for everyone who cannot edit it
export function GoalDetailsPanel({ goal, coverage, onClose }: GoalDetailsPanelProps) {
  return (
    <SidePanel eyebrow="Cel planu" title={goal.name} subtitle={`Cel ${goalCategoryLabel[goal.category]}`} onClose={onClose}>
      <section>
        <h3 className="text-label-lg">Opis</h3>
        <p className="mt-1 whitespace-pre-line text-body-md text-on-surface-muted">{goal.description ?? 'Drużynowy nie opisał tego celu.'}</p>
      </section>
      {coverage && (
        <section>
          <h3 className="text-label-lg">Pokrycie</h3>
          <ul className="mt-2 rounded-md border border-line">
            <CoverageRow goal={coverage} />
          </ul>
          <p className="mt-2 text-label-sm text-on-surface-muted">Suma wag z zajęć i z punktów przebiegu. Cel jest pokryty od 10.</p>
        </section>
      )}
    </SidePanel>
  )
}
