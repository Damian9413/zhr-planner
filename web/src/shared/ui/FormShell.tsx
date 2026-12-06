import type { ReactNode } from 'react'
import { Link } from 'react-router'

type Crumb = { label: string; to?: string }

// breadcrumb and title around a full page form
export function FormShell({ crumbs, title, children }: { crumbs: Crumb[]; title: string; children: ReactNode }) {
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <nav aria-label="Ścieżka" className="flex flex-wrap items-center gap-2 text-label-sm text-on-surface-muted">
        {crumbs.map((crumb, index) => (
          <span key={`${crumb.label}-${index}`} className="flex items-center gap-2">
            {index > 0 && <span aria-hidden="true">›</span>}
            {crumb.to ? (
              <Link to={crumb.to} className="hover:text-on-surface">
                {crumb.label}
              </Link>
            ) : (
              <span className="text-on-surface">{crumb.label}</span>
            )}
          </span>
        ))}
      </nav>
      <h1 className="font-display text-display-lg">{title}</h1>
      {children}
    </div>
  )
}
