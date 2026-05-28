import type { ReactNode } from 'react'

type EmptyStateProps = {
  icon?: ReactNode
  headline: string
  subtext: string
  action?: ReactNode
}

export function EmptyState({ icon, headline, subtext, action }: EmptyStateProps) {
  return (
    <div className="empty-state">
      {icon && <div className="empty-state__icon">{icon}</div>}
      <h3 className="empty-state__headline">{headline}</h3>
      <p className="empty-state__subtext">{subtext}</p>
      {action && <div className="empty-state__action">{action}</div>}
    </div>
  )
}
