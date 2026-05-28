type PasswordStrengthProps = {
  password: string
}

type Level = 'none' | 'weak' | 'medium' | 'strong'

function evaluateStrength(password: string): Level {
  if (!password) return 'none'
  const classes = [
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /\d/.test(password),
    /[^a-zA-Z0-9]/.test(password),
  ].filter(Boolean).length
  if (password.length < 8 || classes <= 1) return 'weak'
  if (password.length >= 10 && classes >= 3) return 'strong'
  return 'medium'
}

const config: Record<Level, { width: string; color: string }> = {
  none: { width: '0%', color: 'transparent' },
  weak: { width: '33%', color: '#f87171' },
  medium: { width: '66%', color: '#fbbf24' },
  strong: { width: '100%', color: '#4ade80' },
}

export function PasswordStrength({ password }: PasswordStrengthProps) {
  const level = evaluateStrength(password)
  const c = config[level]

  if (level === 'none') return null

  return (
    <div className="password-strength">
      <div className="password-strength__bar">
        <div
          className="password-strength__fill"
          style={{ width: c.width, backgroundColor: c.color }}
        />
      </div>
      <span className="password-strength__label" style={{ color: c.color }}>
        {level}
      </span>
    </div>
  )
}
