import type { ReactNode } from 'react'

type PageLayoutProps = {
  children: ReactNode
  className?: string
}

export function PageLayout({ children, className = '' }: PageLayoutProps) {
  return (
    <main className={`page-layout ${className}`}>
      {children}
    </main>
  )
}
