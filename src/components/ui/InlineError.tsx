type InlineErrorProps = {
  message: string
  onRetry?: () => void
}

export function InlineError({ message, onRetry }: InlineErrorProps) {
  return (
    <div className="inline-error">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="inline-error__icon">
        <circle cx="8" cy="8" r="7" stroke="#f87171" strokeWidth="1.5"/>
        <path d="M5.5 5.5L10.5 10.5M10.5 5.5L5.5 10.5" stroke="#f87171" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
      <span className="inline-error__text">{message}</span>
      {onRetry && (
        <button className="inline-error__retry" onClick={onRetry}>Retry</button>
      )}
    </div>
  )
}
