import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'

function useScrollReveal() {
  const ref = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.15 }
    )
    const children = el.querySelectorAll('[data-reveal]')
    children.forEach((child) => observer.observe(child))
    return () => observer.disconnect()
  }, [])
  return ref
}

const stats = [
  { value: '12,847+', label: 'Active Listings' },
  { value: '94,200+', label: 'Connected Clients' },
  { value: '2.1K/s', label: 'Price Updates' },
  { value: '340+', label: 'Coins Available' },
]

const features = [
  {
    title: 'Real-Time Price Feed',
    desc: 'Live SSE streaming with sub-second latency. Every price tick reaches your screen in real time.',
  },
  {
    title: 'Verified Listings',
    desc: 'Every coin listing is vetted and verified. No scams, no rug pulls — just real projects.',
  },
  {
    title: 'Subscriber Analytics',
    desc: 'Know your audience. Track subscriber growth, retention, and engagement over time.',
  },
  {
    title: 'Instant Activation',
    desc: 'List your coin and go live in minutes. One-time payment, lifetime listing.',
  },
]

const steps = [
  { num: '01', title: 'Create an Account', desc: 'Sign up as a lister or subscriber in under 30 seconds.' },
  { num: '02', title: 'List Your Coin', desc: 'Choose your coin, write a description, and complete payment.' },
  { num: '03', title: 'Go Live', desc: 'Your listing appears on the World Screen immediately. Start broadcasting.' },
]

const tiers = [
  {
    name: 'Subscriber',
    price: '$0',
    period: 'free',
    features: ['Real-time price feed', 'Subscribe to unlimited coins', 'Live dashboard', 'Price alerts'],
    featured: false,
    comingSoon: false,
  },
  {
    name: 'Lister',
    price: '$9.99',
    period: 'one-time',
    features: ['List your coin', 'Subscriber analytics', 'Live dashboard', 'Price broadcasting'],
    featured: true,
    comingSoon: false,
  },
  {
    name: 'Pro',
    price: '—',
    period: 'coming soon',
    features: ['Multiple listings', 'API access', 'White-label embed', 'Priority support'],
    featured: false,
    comingSoon: true,
  },
]

export function LandingPage() {
  useDocumentTitle('CryptoTracker — Real-Time Crypto Listings')
  const sectionRef = useScrollReveal()

  return (
    <div className="landing">
      {/* Hero */}
      <section className="hero">
        <div className="hero__inner">
          <div className="hero__eyebrow animate-in delay-200">
            <span className="hero__dot" />
            Live prices. No account needed.
          </div>
          <h1 className="hero__headline animate-in delay-400">
            Real-Time Crypto Prices.<br />Your Market, Your Terms.
          </h1>
          <p className="hero__subheadline animate-in delay-500">
            Watch live prices stream in real time. Subscribe to the coins that matter.
            List your own coin and broadcast to thousands — all from one platform.
          </p>
          <div className="hero__actions animate-in delay-600">
            <Link to="/world" className="btn btn--filled btn--lg">View Live Prices</Link>
            <Link to="/register" className="btn btn--ghost btn--lg">List Your Coin</Link>
          </div>
          <div className="hero__dashboard animate-in delay-800">
            <div className="hero-dashboard">
              <div className="hero-dashboard__header">
                <div className="hero-dashboard__stat">
                  <span className="hero-dashboard__stat-value">$67,234.56</span>
                  <span className="hero-dashboard__stat-label">BTC/USD</span>
                </div>
                <div className="hero-dashboard__stat">
                  <span className="hero-dashboard__stat-value">$3,456.78</span>
                  <span className="hero-dashboard__stat-label">ETH/USD</span>
                </div>
                <div className="hero-dashboard__stat">
                  <span className="hero-dashboard__stat-value">$98.12</span>
                  <span className="hero-dashboard__stat-label">SOL/USD</span>
                </div>
                <div className="hero-dashboard__stat">
                  <span className="hero-dashboard__stat-value">$0.45</span>
                  <span className="hero-dashboard__stat-label">XRP/USD</span>
                </div>
              </div>
              <div className="hero-dashboard__chart">
                {[40, 65, 45, 80, 55, 90, 70, 95, 60, 85, 50, 75].map((h, i) => (
                  <div key={i} className="hero-dashboard__bar" style={{ height: `${h}%` }} />
                ))}
              </div>
              <div className="hero-dashboard__rows">
                {['BTC', 'ETH', 'SOL', 'XRP', 'ADA', 'DOT'].map((sym) => (
                  <div key={sym} className="hero-dashboard__row">
                    <span className="hero-dashboard__row-sym">{sym}</span>
                    <span className="hero-dashboard__row-price">${(Math.random() * 100000).toFixed(2)}</span>
                    <span className="hero-dashboard__row-change">
                      {Math.random() > 0.5 ? '+' : ''}{(Math.random() * 5).toFixed(2)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="stats-bar">
        {stats.map((s) => (
          <div key={s.label} className="stats-bar__item">
            <span className="stats-bar__value">{s.value}</span>
            <span className="stats-bar__label">{s.label}</span>
          </div>
        ))}
      </section>

      {/* Features bento */}
      <section className="features" ref={sectionRef}>
        <div className="features__grid">
          {features.map((f, i) => (
            <div
              key={f.title}
              className={`card features__card ${i === 0 ? 'features__card--tall' : ''}`}
              data-reveal
              style={{ '--index': i } as React.CSSProperties}
            >
              <div className="features__card-content">
                <h3 className="features__card-title">{f.title}</h3>
                <p className="features__card-desc">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="how-it-works" id="how-it-works">
        <h2 className="section-title" data-reveal>How It Works</h2>
        <div className="how-it-works__grid">
          {steps.map((s, i) => (
            <div key={s.num} className="how-it-works__step" data-reveal style={{ '--index': i } as React.CSSProperties}>
              <div className="how-it-works__num">{s.num}</div>
              <h3 className="how-it-works__title">{s.title}</h3>
              <p className="how-it-works__desc">{s.desc}</p>
              {i < steps.length - 1 && <div className="how-it-works__connector" />}
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="pricing" id="pricing">
        <h2 className="section-title" data-reveal>Pricing</h2>
        <div className="pricing__grid">
          {tiers.map((tier, i) => (
            <div
              key={tier.name}
              className={`card pricing__card ${tier.featured ? 'pricing__card--featured' : ''} ${tier.comingSoon ? 'pricing__card--muted' : ''}`}
              data-reveal
              style={{ '--index': i } as React.CSSProperties}
            >
              {tier.comingSoon && <span className="pricing__badge">Coming Soon</span>}
              <h3 className="pricing__card-name">{tier.name}</h3>
              <div className="pricing__card-price">
                <span className="pricing__price-value">{tier.price}</span>
                <span className="pricing__price-period">{tier.period}</span>
              </div>
              <ul className="pricing__features">
                {tier.features.map((f) => (
                  <li key={f} className="pricing__feature">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M2 7.5L5 10.5L12 3.5" stroke="#4ade80" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
              {!tier.comingSoon && (
                <Link
                  to={tier.featured ? '/register' : '/world'}
                  className={`btn ${tier.featured ? 'btn--filled' : 'btn--ghost'} pricing__cta`}
                >
                  {tier.featured ? 'List Your Coin' : 'Get Started'}
                </Link>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Closing CTA */}
      <section className="closing-cta">
        <div className="hero__inner">
          <h1 className="hero__headline" data-reveal>
            Real-Time Crypto Prices.<br />Your Market, Your Terms.
          </h1>
          <div className="hero__actions" data-reveal>
            <Link to="/world" className="btn btn--filled btn--lg">View Live Prices</Link>
            <Link to="/register" className="btn btn--ghost btn--lg">List Your Coin</Link>
          </div>
        </div>
        <section className="stats-bar">
          {stats.map((s) => (
            <div key={s.label} className="stats-bar__item">
              <span className="stats-bar__value">{s.value}</span>
              <span className="stats-bar__label">{s.label}</span>
            </div>
          ))}
        </section>
      </section>

      <style>{`
        .hero-dashboard__row-change {
          color: ${Math.random() > 0.5 ? '#4ade80' : '#f87171'};
        }
      `}</style>
    </div>
  )
}
