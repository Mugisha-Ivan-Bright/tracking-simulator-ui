type ConnectionStatusProps = {
  status: 'connected' | 'reconnecting' | 'disconnected'
}

const config = {
  connected: { dot: 'status-dot--green', text: 'Live' },
  reconnecting: { dot: 'status-dot--amber', text: 'Reconnecting...' },
  disconnected: { dot: 'status-dot--red', text: 'Disconnected' },
}

export function ConnectionStatus({ status }: ConnectionStatusProps) {
  const c = config[status]
  return (
    <div className="connection-status" aria-live="polite">
      <span className={`status-dot ${c.dot}`} />
      <span className="connection-status__text">{c.text}</span>
    </div>
  )
}
