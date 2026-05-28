type ConfirmInlineProps = {
  message: string
  onConfirm: () => void
  onCancel: () => void
  loading?: boolean
}

export function ConfirmInline({ message, onConfirm, onCancel, loading }: ConfirmInlineProps) {
  return (
    <div className="confirm-inline">
      <p className="confirm-inline__message">{message}</p>
      <div className="confirm-inline__actions">
        <button className="btn btn--destructive" onClick={onConfirm} disabled={loading}>
          {loading ? <span className="spinner" /> : 'Yes, Suspend'}
        </button>
        <button className="btn btn--ghost" onClick={onCancel} disabled={loading}>
          Cancel
        </button>
      </div>
    </div>
  )
}
