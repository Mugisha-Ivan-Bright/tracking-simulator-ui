import type { ReactNode } from 'react'

type CardProps = {
  children: ReactNode
  featured?: boolean
  className?: string
  style?: React.CSSProperties
}

export function Card({ children, featured = false, className = '', style }: CardProps) {
  return (
    <div
      className={`card ${featured ? 'card--featured' : ''} ${className}`}
      style={style}
    >
      {children}
    </div>
  )
}
