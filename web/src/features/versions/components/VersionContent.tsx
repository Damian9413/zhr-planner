import type { ReactNode } from 'react'
import type { ActivitySnapshot, WorkPlanSnapshotContent } from '../../../shared/api/types'
import {
  formatDateRange,
  formatDay,
  formatHours,
  goalCategories,
  goalCategoryHeading,
  scheduleBlockLabel,
  staffRoleLabel,
  tripTypeLabel,
} from '../../../shared/format/labels'
import { Card } from '../../../shared/ui/Card'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <h3 className="border-b border-line px-4 py-3 text-label-lg">{title}</h3>
      {children}
    </Card>
  )
}

function Empty({ text }: { text: string }) {
  return <p className="px-4 py-4 text-body-md text-on-surface-muted">{text}</p>
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 border-t border-line px-4 py-2.5 first:border-t-0 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
      <dt className="text-label-sm text-on-surface-muted">{label}</dt>
      <dd className="whitespace-pre-line text-body-md text-on-surface">{children}</dd>
    </div>
  )
}

// the activities of one version grouped by the day they start, in the schedule order
function byDay(activities: ActivitySnapshot[]) {
  const days = new Map<string, ActivitySnapshot[]>()
  for (const activity of activities) days.set(activity.startDate, [...(days.get(activity.startDate) ?? []), activity])
  return [...days.entries()]
}

// a version as komenda got it, read only
export function VersionContent({ content }: { content: WorkPlanSnapshotContent }) {
  const goalNames = new Map(content.goals.map((goal) => [goal.id, goal.name]))

  return (
    <div className="flex flex-col gap-4">
      <Section title="Plan">
        <dl>
          <Field label="Nazwa">{content.name}</Field>
          <Field label="Forma i termin">
            {tripTypeLabel[content.tripType]} · <span className="tabular-nums">{formatDateRange(content.startDate, content.endDate)}</span>
          </Field>
          <Field label="Miejsce">{content.location ?? <span className="text-on-surface-muted">brak</span>}</Field>
          {content.characteristics && <Field label="Charakterystyka">{content.characteristics}</Field>}
          {content.dailySchedule && <Field label="Rozkład dnia">{content.dailySchedule}</Field>}
        </dl>
      </Section>

      <Section title="Harmonogram">
        {content.activities.length === 0 && <Empty text="W tej wersji nie było zajęć." />}
        {byDay(content.activities).map(([day, activities]) => (
          <section key={day} aria-label={formatDay(day)}>
            <h4 className="bg-surface-subtle px-4 py-2 text-label-sm text-on-surface-muted tabular-nums">{formatDay(day)}</h4>
            <ul>
              {activities.map((activity) => {
                const hours = formatHours(activity.startTime, activity.endTime)
                const person = activity.responsibleStaffName ?? activity.responsiblePerson
                const goals = activity.goals.map((goal) => `${goalNames.get(goal.goalId) ?? 'cel usunięty'} (${goal.weight})`)
                return (
                  <li key={activity.id} className="flex flex-col gap-0.5 border-t border-line px-4 py-2.5 first:border-t-0 sm:flex-row sm:gap-4">
                    <span className="w-32 shrink-0 text-label-sm text-on-surface-muted tabular-nums">
                      {scheduleBlockLabel[activity.startBlock]}
                      {hours && ` · ${hours}`}
                    </span>
                    <div className="min-w-0">
                      <p className="text-body-md text-on-surface">{activity.name}</p>
                      <p className="text-label-sm text-on-surface-muted">
                        {[person, activity.steps.length > 0 ? `${activity.steps.length} pkt przebiegu` : null, goals.length > 0 ? `cele: ${goals.join(', ')}` : null]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </Section>

      <Section title="Cele">
        {content.goals.length === 0 && <Empty text="W tej wersji nie było celów." />}
        {goalCategories.map((category) => {
          const goals = content.goals.filter((goal) => goal.category === category)
          if (goals.length === 0) return null
          return (
            <section key={category} aria-label={goalCategoryHeading[category]}>
              <h4 className="bg-surface-subtle px-4 py-2 text-label-sm text-on-surface-muted">{goalCategoryHeading[category]}</h4>
              <ul>
                {goals.map((goal) => (
                  <li key={goal.id} className="border-t border-line px-4 py-2.5 text-body-md text-on-surface first:border-t-0">
                    {goal.name}
                    {goal.description && <span className="block text-label-sm text-on-surface-muted">{goal.description}</span>}
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </Section>

      <div className="grid gap-4 md:grid-cols-3">
        <Section title="Zastępy">
          {content.patrols.length === 0 && <Empty text="Brak zastępów." />}
          <ul>
            {content.patrols.map((patrol) => (
              <li key={patrol.name} className="border-t border-line px-4 py-2.5 text-body-md first:border-t-0">
                {patrol.name} <span className="text-on-surface-muted tabular-nums">· {patrol.memberCount} os.</span>
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Kadra">
          {content.staff.length === 0 && <Empty text="Brak kadry." />}
          <ul>
            {content.staff.map((member) => (
              <li key={member.name} className="border-t border-line px-4 py-2.5 text-body-md first:border-t-0">
                {member.name} <span className="text-on-surface-muted">· {staffRoleLabel[member.role]}</span>
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Linki">
          {content.links.length === 0 && <Empty text="Brak linków." />}
          <ul>
            {content.links.map((link) => (
              <li key={link.url} className="border-t border-line px-4 py-2.5 text-body-md first:border-t-0">
                <a href={link.url} target="_blank" rel="noopener noreferrer" className="break-words text-on-surface underline underline-offset-4 hover:text-primary">
                  {link.title}
                </a>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </div>
  )
}
