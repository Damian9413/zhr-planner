import type { HTMLAttributes } from 'react'
import { cx } from './cx'

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('rounded-lg border border-line bg-surface-card', className)} {...props} />
}
