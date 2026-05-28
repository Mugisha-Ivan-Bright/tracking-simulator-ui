import { Component } from 'react'
import type { ReactNode, ErrorInfo } from 'react'

type Props = {
  children: ReactNode
  onError?: () => void
}

type State = {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info)
    this.props.onError?.()
  }

  render() {
    if (this.state.hasError) {
      return <FullPageError error={this.state.error} />
    }
    return this.props.children
  }
}

function FullPageError({ error }: { error: Error | null }) {
  return (
    <div className="error-page">
      <div className="error-page__logo">CryptoTracker</div>
      <div className="error-page__content">
        <h1 className="error-page__headline">Something went wrong</h1>
        <p className="error-page__subtext">
          An unexpected error occurred. Try refreshing the page.
        </p>
        {import.meta.env.DEV && error && (
          <pre className="error-page__stack">{error.message}{error.stack ? `\n\n${error.stack}` : ''}</pre>
        )}
        <div className="error-page__actions">
          <button className="btn btn--filled" onClick={() => window.location.reload()}>
            Refresh Page
          </button>
          <a href="/" className="btn btn--ghost">Go Home</a>
        </div>
      </div>
    </div>
  )
}

export function SectionErrorBoundary({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary onError={() => console.error('Section error')}>
      {children}
    </ErrorBoundary>
  )
}
