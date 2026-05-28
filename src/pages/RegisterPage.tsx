import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'
import { RegisterForm } from '../components/forms/RegisterForm.tsx'

export function RegisterPage() {
  useDocumentTitle('Create Account — CryptoTracker')

  return (
    <div className="split-page">
      <div className="split-page__brand">
        <div className="split-page__brand-overlay" />
        <div className="split-page__brand-content">
          <h2 className="split-page__tagline">Real-time prices.<br />Zero friction.</h2>
          <p className="split-page__sub">Join thousands tracking the crypto market live.</p>
        </div>
      </div>
      <div className="split-page__form">
        <div className="split-page__form-inner">
          <h1 className="split-page__form-title">Create Account</h1>
          <RegisterForm />
        </div>
      </div>
    </div>
  )
}
