import { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { login } from '../../api/auth.ts'
import { useAuthStore } from '../../store/auth.ts'
import { useToastStore } from '../../store/toast.ts'
import { Button } from '../ui/Button.tsx'

export function LoginForm() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const setAuth = useAuthStore((s) => s.setAuth)
  const addToast = useToastStore((s) => s.add)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) return
    setLoading(true)
    setError('')
    try {
      const res = await login({ email, password })
      localStorage.setItem('refreshToken', res.refreshToken)
      setAuth(res.accessToken, res.userId, res.role)
      const next = searchParams.get('next') || '/world'
      navigate(next)
    } catch (err: unknown) {
      const apiErr = err as { status?: number; message?: string }
      if (apiErr.status === 401) {
        setError('Incorrect email or password')
      } else {
        addToast({ variant: 'error', message: apiErr.message || 'Something went wrong.' })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <div className="auth-form__field">
        <label htmlFor="login-email" className="auth-form__label">Email</label>
        <input
          id="login-email"
          type="email"
          className="auth-form__input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={loading}
          autoComplete="email"
        />
      </div>

      <div className="auth-form__field">
        <label htmlFor="login-password" className="auth-form__label">Password</label>
        <input
          id="login-password"
          type="password"
          className={`auth-form__input ${error ? 'auth-form__input--error' : ''}`}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={loading}
          autoComplete="current-password"
        />
        {error && <p className="auth-form__error-text">{error}</p>}
      </div>

      <Button type="submit" loading={loading} disabled={loading}>
        Sign In
      </Button>

      <p className="auth-form__footer">
        Don't have an account? <Link to="/register" className="auth-form__link">Create one</Link>
      </p>
    </form>
  )
}
