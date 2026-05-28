import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'
import { LoginForm } from '../components/forms/LoginForm.tsx'

export function LoginPage() {
  useDocumentTitle('Sign In — CryptoTracker')

  return (
    <div className="split-page">
      <div className="split-page__brand">
        <div className="split-page__brand-overlay" />
        <div className="split-page__brand-content">
          <h2 className="split-page__tagline">Your market.<br />Your dashboard.</h2>
          <p className="split-page__sub">Sign in to manage listings and watch your portfolio.</p>
        </div>
      </div>
      <div className="split-page__form">
        <div className="split-page__form-inner">
          <h1 className="split-page__form-title">Sign In</h1>
          <LoginForm />
        </div>
      </div>
    </div>
  )
}
