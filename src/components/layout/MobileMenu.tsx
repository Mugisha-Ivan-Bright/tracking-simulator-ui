import { Link } from 'react-router-dom'
import { useAuthStore } from '../../store/auth.ts'

type MobileMenuProps = {
  isOpen: boolean
  onClose: () => void
  onLogout: () => void
}

export function MobileMenu({ isOpen, onClose, onLogout }: MobileMenuProps) {
  const { isAuthenticated } = useAuthStore()

  if (!isOpen) return null

  return (
    <div className="mobile-menu" onClick={onClose}>
      <div className="mobile-menu__inner" onClick={(e) => e.stopPropagation()}>
        <button className="mobile-menu__close" onClick={onClose} aria-label="Close menu">
          \u00D7
        </button>
        <div className="mobile-menu__links">
          <Link to="/world" className="mobile-menu__link" onClick={onClose}>World Screen</Link>
          <a href="/#how-it-works" className="mobile-menu__link" onClick={onClose}>How It Works</a>
          <a href="/#pricing" className="mobile-menu__link" onClick={onClose}>Pricing</a>
          {isAuthenticated && (
            <>
              <Link to="/dashboard/listings" className="mobile-menu__link" onClick={onClose}>My Listings</Link>
              <Link to="/dashboard/subscriptions" className="mobile-menu__link" onClick={onClose}>My Watchlist</Link>
            </>
          )}
        </div>
        <div className="mobile-menu__actions">
          {isAuthenticated ? (
            <button className="btn btn--ghost mobile-menu__action-btn" onClick={() => { onLogout(); onClose() }}>
              Sign Out
            </button>
          ) : (
            <>
              <Link to="/login" className="btn btn--ghost mobile-menu__action-btn" onClick={onClose}>Sign In</Link>
              <Link to="/register" className="btn btn--filled mobile-menu__action-btn" onClick={onClose}>Get Started</Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
