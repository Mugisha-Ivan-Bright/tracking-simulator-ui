import type { ListingStatus } from '../../types/api.ts'

type StatusBadgeProps = {
  status: ListingStatus
}

const config: Record<ListingStatus, { label: string; className: string; icon: string }> = {
  PENDING_PAYMENT: { label: 'Awaiting Payment', className: 'badge--pending', icon: '\u23F3' },
  ACTIVE: { label: 'Live', className: 'badge--active', icon: '' },
  SUSPENDED: { label: 'Suspended', className: 'badge--suspended', icon: '\u23F8' },
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const c = config[status]
  return (
    <span className={`badge ${c.className}`}>
      {status === 'ACTIVE' && <span className="badge__dot" />}
      {status !== 'ACTIVE' && <span className="badge__icon">{c.icon}</span>}
      {c.label}
    </span>
  )
}
