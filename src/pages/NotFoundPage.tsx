import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'

export function NotFoundPage() {
  useDocumentTitle('Page Not Found — CryptoTracker')

  return (
    <div className="not-found">
      <h1 className="not-found__code">404</h1>
      <h2 className="not-found__headline">Page not found</h2>
      <p className="not-found__subtext">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <div className="not-found__actions">
        <Link to="/" className="btn btn--filled">Back to Home</Link>
        <Link to="/world" className="btn btn--ghost">View Live Prices</Link>
      </div>
    </div>
  )
}
