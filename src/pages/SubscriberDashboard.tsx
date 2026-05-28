import { useState, useEffect, useCallback, useRef, memo } from 'react'
import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'
import { useWebSocket } from '../hooks/useWebSocket.ts'
import { usePriceMap } from '../hooks/usePriceMap.ts'
import { useAuthStore } from '../store/auth.ts'
import { useToastStore } from '../store/toast.ts'
import { getMySubscriptions, unsubscribe } from '../api/subscriptions.ts'
import { getMyListings } from '../api/listings.ts'
import { Navbar } from '../components/layout/Navbar.tsx'
import { PageLayout } from '../components/layout/PageLayout.tsx'
import { Card } from '../components/ui/Card.tsx'
import { PriceCell } from '../components/ui/PriceCell.tsx'
import { ConnectionStatus } from '../components/ui/ConnectionStatus.tsx'
import { SubCardSkeleton } from '../components/ui/SkeletonLoader.tsx'
import { EmptyState } from '../components/ui/EmptyState.tsx'
import type { Subscription, PriceEvent } from '../types/api.ts'

type SubCardProps = {
  sub: Subscription
  priceEvent?: PriceEvent
  onUnsubscribe: (id: string) => void
}

const SubCard = memo(function SubCard({ sub, priceEvent, onUnsubscribe }: SubCardProps) {
  const price = priceEvent?.price ?? sub.listing.subscriberCount
  const change = priceEvent?.change ?? 0
  const changePercent = priceEvent?.changePercent ?? 0

  const handleUnsub = () => {
    const card = document.getElementById(`sub-card-${sub.id}`)
    card?.classList.add('sub-card--exiting')
    setTimeout(() => onUnsubscribe(sub.id), 200)
  }

  return (
    <div id={`sub-card-${sub.id}`} className="sub-card">
      <Card>
        <div className="listing-card__header">
          <span className="listing-card__symbol">{sub.listing.coinSymbol}</span>
          <span className="listing-card__name">{sub.listing.coinName}</span>
        </div>
        <PriceCell price={price} change={change} changePercent={changePercent} />
        <div className="listing-card__footer">
          <button className="btn btn--ghost btn--sm" onClick={handleUnsub}>
            Unsubscribe
          </button>
        </div>
      </Card>
    </div>
  )
})

export function SubscriberDashboard() {
  useDocumentTitle('My Watchlist — CryptoTracker')

  const { isAuthenticated, userId } = useAuthStore()
  const addToast = useToastStore((s) => s.add)

  const [subs, setSubs] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(true)
  const [hasListings, setHasListings] = useState(false)

  const priceMap = usePriceMap()
  const priceMapRef = useRef(priceMap)
  priceMapRef.current = priceMap

  const handleWsMessage = useCallback((event: MessageEvent) => {
    try {
      const data = JSON.parse(event.data) as PriceEvent
      if (data && data.listingId) {
        priceMapRef.current.update(data)
      }
    } catch {
      // skip
    }
  }, [])

  const wsUrl = `${import.meta.env.VITE_WS_URL || 'ws://localhost:8080'}/ws/dashboard/${userId}`
  const { status } = useWebSocket({
    url: wsUrl,
    onMessage: handleWsMessage,
    enabled: isAuthenticated && !loading && subs.length > 0,
  })

  useEffect(() => {
    if (!isAuthenticated) return
    setLoading(true)
    Promise.all([
      getMySubscriptions(),
      getMyListings().then((l) => setHasListings(l.length > 0)).catch(() => {}),
    ])
      .then(([data]) => {
        setSubs(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [isAuthenticated])

  const handleUnsubscribe = useCallback(async (subId: string) => {
    setSubs((prev) => prev.filter((s) => s.id !== subId))
    const sub = subs.find((s) => s.id === subId)
    try {
      await unsubscribe(sub?.listingId || '')
      addToast({ variant: 'success', message: `Unsubscribed from ${sub?.listing.coinName || 'coin'}.` })
    } catch (err: unknown) {
      setSubs((prev) => {
        if (sub && !prev.find((s) => s.id === subId)) return [...prev, sub]
        return prev
      })
      addToast({ variant: 'error', message: (err as { message?: string }).message || 'Failed to unsubscribe.' })
    }
  }, [subs, addToast])

  return (
    <div className="subscriber-dashboard">
      <Navbar />
      <PageLayout>
        <div className="dashboard__header">
          <div>
            <h1 className="dashboard__title">My Watchlist</h1>
            <p className="dashboard__subtitle">
              {status === 'connected'
                ? `Receiving live updates for ${subs.length} coins`
                : 'Connection lost'}
            </p>
          </div>
          <div className="dashboard__header-actions">
            <ConnectionStatus status={status} />
            {hasListings && (
              <Link to="/dashboard/listings" className="btn btn--ghost btn--sm">
                My Listings \u2192
              </Link>
            )}
          </div>
        </div>

        {loading ? (
          <div className="dashboard__grid">
            {Array.from({ length: 3 }).map((_, i) => (
              <SubCardSkeleton key={i} />
            ))}
          </div>
        ) : subs.length === 0 ? (
          <EmptyState
            headline="Your watchlist is empty"
            subtext="Head to the World Screen to find coins you want to follow."
            action={
              <Link to="/world" className="btn btn--filled">Browse Live Prices</Link>
            }
          />
        ) : (
          <div className="dashboard__grid">
            {subs.map((sub) => (
              <SubCard
                key={sub.id}
                sub={sub}
                priceEvent={priceMap.get(sub.listingId)}
                onUnsubscribe={handleUnsubscribe}
              />
            ))}
          </div>
        )}
      </PageLayout>
    </div>
  )
}
