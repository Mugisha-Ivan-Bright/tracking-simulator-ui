import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { register } from '../../api/auth.ts'
import { useAuthStore } from '../../store/auth.ts'
import { useToastStore } from '../../store/toast.ts'
import { PasswordStrength } from '../ui/PasswordStrength.tsx'
import { Button } from '../ui/Button.tsx'

type FormErrors = {
  email?: string
  password?: string
  confirmPassword?: string
}

export function RegisterForm() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)
  const addToast = useToastStore((s) => s.add)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})
  const [loading, setLoading] = useState(false)
  const [touched, setTouched] = useState<Record<string, boolean>>({})

  const validate = (): FormErrors => {
    const errs: FormErrors = {}
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errs.email = 'Valid email required'
    }
    if (!password || password.length < 8) {
      errs.password = 'Minimum 8 characters'
    }
    if (confirmPassword !== password) {
      errs.confirmPassword = 'Passwords must match'
    }
    return errs
  }

  const handleBlur = (field: string) => {
    setTouched((t) => ({ ...t, [field]: true }))
    setErrors(validate())
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    setLoading(true)
    try {
      const res = await register({ email, password })
      localStorage.setItem('refreshToken', res.refreshToken)
      setAuth(res.accessToken, res.userId, res.role)
      navigate('/world')
    } catch (err: unknown) {
      console.error('Register error:', err)
      const apiErr = err as { message?: string; status?: number }
      if (apiErr.status && apiErr.status < 500 && apiErr.message) {
        if (apiErr.message.toLowerCase().includes('email')) {
          setErrors({ email: apiErr.message })
        } else if (apiErr.message.toLowerCase().includes('password')) {
          setErrors({ password: apiErr.message })
        } else {
          setErrors({ email: apiErr.message })
        }
      } else if (apiErr.status && apiErr.status >= 500) {
        addToast({ variant: 'error', message: `Server error (${apiErr.status}). Please try again later.` })
      } else {
        addToast({ variant: 'error', message: 'Could not connect to server. Check that the backend is running.' })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <div className="auth-form__field">
        <label htmlFor="register-email" className="auth-form__label">Email</label>
        <input
          id="register-email"
          type="email"
          className={`auth-form__input ${errors.email && touched.email ? 'auth-form__input--error' : ''}`}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => handleBlur('email')}
          disabled={loading}
          autoComplete="email"
        />
        {errors.email && touched.email && (
          <p className="auth-form__error-text">{errors.email}</p>
        )}
      </div>

      <div className="auth-form__field">
        <label htmlFor="register-password" className="auth-form__label">Password</label>
        <input
          id="register-password"
          type="password"
          className={`auth-form__input ${errors.password && touched.password ? 'auth-form__input--error' : ''}`}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onBlur={() => handleBlur('password')}
          disabled={loading}
          autoComplete="new-password"
        />
        <PasswordStrength password={password} />
        {errors.password && touched.password && (
          <p className="auth-form__error-text">{errors.password}</p>
        )}
      </div>

      <div className="auth-form__field">
        <label htmlFor="register-confirm" className="auth-form__label">Confirm Password</label>
        <input
          id="register-confirm"
          type="password"
          className={`auth-form__input ${errors.confirmPassword && touched.confirmPassword ? 'auth-form__input--error' : ''}`}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          onBlur={() => handleBlur('confirmPassword')}
          disabled={loading}
          autoComplete="new-password"
        />
        {errors.confirmPassword && touched.confirmPassword && (
          <p className="auth-form__error-text">{errors.confirmPassword}</p>
        )}
      </div>

      <Button type="submit" loading={loading} disabled={loading}>
        Create Account
      </Button>

      <p className="auth-form__footer">
        Already have an account? <Link to="/login" className="auth-form__link">Sign in</Link>
      </p>
    </form>
  )
}
