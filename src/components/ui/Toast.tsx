import { useEffect, useState } from 'react'
import type { Toast as ToastType } from '../../store/toast.ts'
import { useToastStore } from '../../store/toast.ts'

const icons: Record<string, string> = {
  success: '\u2713',
  error: '\u2717',
  warning: '\u26A0',
  info: '\u2139',
}

export function ToastItem({ toast }: { toast: ToastType }) {
  const [exiting, setExiting] = useState(false)
  const dismiss = useToastStore((s) => s.dismiss)

  useEffect(() => {
    if (toast.persistent) return
    const dur = toast.duration ?? (toast.variant === 'error' ? 6000 : 4000)
    const timer = setTimeout(() => {
      setExiting(true)
      setTimeout(() => dismiss(toast.id), 200)
    }, dur)
    return () => clearTimeout(timer)
  }, [toast, dismiss])

  return (
    <div
      className={`toast toast--${toast.variant} ${exiting ? 'toast--exit' : ''}`}
      role={toast.variant === 'error' ? 'alert' : 'status'}
      aria-live={toast.variant === 'error' ? 'assertive' : 'polite'}
    >
      <div className="toast__border" />
      <div className="toast__body">
        <span className="toast__icon">{icons[toast.variant]}</span>
        <p className="toast__message">{toast.message}</p>
      </div>
      <button className="toast__close" onClick={() => dismiss(toast.id)} aria-label="Dismiss">
        \u00D7
      </button>
    </div>
  )
}
