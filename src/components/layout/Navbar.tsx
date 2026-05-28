import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/auth.ts'
import { logout } from '../../api/auth.ts'
import { MobileMenu } from './MobileMenu.tsx'

export function Navbar() {
  const { isAuthenticated, userId, clearAuth } = useAuthStore()
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()

  const handleLogout = () => {
    const token = localStorage.getItem('refreshToken')
    if (token) {
      logout(token).catch(() => {})
      localStorage.removeItem('refreshToken')
    }
    clearAuth()
    navigate('/')
  }

  return (
    <nav className="navbar">
      <div className="navbar__inner">
        <Link to="/" className="navbar__logo">
          CryptoTracker
        </Link>

        <div className="navbar__links">
          <Link to="/world" className="navbar__link">World Screen</Link>
          <a href="/#how-it-works" className="navbar__link">How It Works</a>
          <a href="/#pricing" className="navbar__link">Pricing</a>
          {isAuthenticated && (
            <Link to="/dashboard/listings" className="navbar__link">Dashboard</Link>
          )}
        </div>

        <div className="navbar__actions">
          {isAuthenticated ? (
            <div className="navbar__user">
              <span className="navbar__email">{userId?.slice(0, 8)}...</span>
              <Link to="/dashboard/listings" className="btn btn--ghost btn--sm">My Listings</Link>
              <Link to="/dashboard/subscriptions" className="btn btn--ghost btn--sm">My Watchlist</Link>
              <button className="btn btn--ghost btn--sm" onClick={handleLogout}>Sign Out</button>
            </div>
          ) : (
            <>
              <Link to="/login" className="btn btn--ghost">Sign In</Link>
              <Link to="/register" className="btn btn--filled">Get Started</Link>
            </>
          )}
        </div>

        <button
          className="navbar__hamburger"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          aria-expanded={mobileOpen}
        >
          <span /><span /><span />
        </button>
      </div>

      <MobileMenu
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onLogout={handleLogout}
      />
    </nav>
  )
}
