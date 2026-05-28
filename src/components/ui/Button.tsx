import type { ReactNode, ButtonHTMLAttributes } from 'react'

type ButtonVariant = 'filled' | 'ghost' | 'destructive'

type ButtonProps = {
  children: ReactNode
  variant?: ButtonVariant
  loading?: boolean
  disabled?: boolean
  onClick?: () => void
  type?: ButtonHTMLAttributes<HTMLButtonElement>['type']
  className?: string
}

export function Button({
  children,
  variant = 'filled',
  loading = false,
  disabled = false,
  onClick,
  type = 'button',
  className = '',
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`btn btn--${variant} ${loading ? 'btn--loading' : ''} ${className}`}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {loading ? (
        <span className="btn__content">
          <span className="spinner" />
        </span>
      ) : (
        children
      )}
    </button>
  )
}
