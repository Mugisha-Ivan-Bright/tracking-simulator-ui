import { useState, useEffect, useCallback, useMemo, memo, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'
import { useSSE } from '../hooks/useSSE.ts'
import { usePriceMap } from '../hooks/usePriceMap.ts'
import { useAuthStore } from '../store/auth.ts'
import { useToastStore } from '../store/toast.ts'
import { getListings } from '../api/listings.ts'
import { getMySubscriptions, subscribe, unsubscribe } from '../api/subscriptions.ts'
import { Navbar } from '../components/layout/Navbar.tsx'
import { Card } from '../components/ui/Card.tsx'
import { PriceCell } from '../components/ui/PriceCell.tsx'
import { ConnectionStatus } from '../components/ui/ConnectionStatus.tsx'
import { ListingCardSkeleton } from '../components/ui/SkeletonLoader.tsx'
import { SearchInput } from '../components/ui/SearchInput.tsx'
import { SortDropdown } from '../components/ui/SortDropdown.tsx'
import { EmptyState } from '../components/ui/EmptyState.tsx'
import { InlineError } from '../components/ui/InlineError.tsx'
import type { Listing, PriceEvent } from '../types/api.ts'

const sortOptions = [
  { value: 'subscribers', label: 'Subscribers (High to Low)' },
  { value: 'change', label: 'Price Change (%)' },
  { value: 'alpha', label: 'Alphabetical' },
]

type ListingCardProps = {
  listing: Listing
  priceEvent?: PriceEvent
  isSubscribed: boolean
  isAuthenticated: boolean
  onSubscribe: (id: string) => void
  onUnsubscribe: (id: string) => void
}

const ListingCard = memo(function ListingCard({
  listing,
  priceEvent,
  isSubscribed,
  isAuthenticated,
  onSubscribe,
  onUnsubscribe,
}: ListingCardProps) {
  const price = priceEvent?.price ?? 0
  const change = priceEvent?.change ?? 0
  const changePercent = priceEvent?.changePercent ?? 0

  return (
    <Card className="listing-card">
      <div className="listing-card__header">
        <span className="listing-card__symbol">{listing.coinSymbol}</span>
        <span className="listing-card__name">{listing.coinName}</span>
        <span className="listing-card__live-badge">LIVE</span>
      </div>
      <PriceCell price={price} change={change} changePercent={changePercent} />
      <div className="listing-card__footer">
        <span className="listing-card__subscribers">{listing.subscriberCount} subscribers</span>
        {isAuthenticated ? (
          isSubscribed ? (
            <button className="btn btn--ghost btn--sm" onClick={() => onUnsubscribe(listing.id)}>
              Subscribed \u2713
            </button>
          ) : (
            <button className="btn btn--filled btn--sm" onClick={() => onSubscribe(listing.id)}>
              Subscribe
            </button>
          )
        ) : (
          <Link to="/login?next=/world" className="listing-card__signin-link">Sign in to subscribe</Link>
        )}
      </div>
    </Card>
  )
})

export function WorldScreen() {
  useDocumentTitle('Live Market — CryptoTracker')

  const { isAuthenticated } = useAuthStore()
  const addToast = useToastStore((s) => s.add)

  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState(false)
  const [subscriptions, setSubscriptions] = useState<Set<string>>(new Set())
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('subscribers')
  const [eventCount, setEventCount] = useState(0)

  const priceMap = usePriceMap()
  const priceMapRef = useRef(priceMap)
  priceMapRef.current = priceMap

  const handlePriceMessage = useCallback((event: MessageEvent) => {
    try {
      const data = JSON.parse(event.data) as PriceEvent
      if (data && data.listingId) {
        priceMapRef.current.update(data)
        setEventCount((c) => c + 1)
      }
    } catch {
      // skip malformed messages
    }
  }, [])

  const sseUrl = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'}/stream/world`
  const { status } = useSSE({
    url: sseUrl,
    onMessage: handlePriceMessage,
    enabled: !loading,
  })

  useEffect(() => {
    setLoading(true)
    setFetchError(false)
    getListings()
      .then((data) => {
        setListings(data)
        setLoading(false)
      })
      .catch(() => {
        setFetchError(true)
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    if (!isAuthenticated) return
    getMySubscriptions()
      .then((subs) => {
        setSubscriptions(new Set(subs.map((s) => s.listingId)))
      })
      .catch(() => {})
  }, [isAuthenticated])

  const handleSubscribe = useCallback(async (listingId: string) => {
    setSubscriptions((prev) => new Set(prev).add(listingId))
    try {
      await subscribe(listingId)
      const listing = listings.find((l) => l.id === listingId)
      addToast({ variant: 'success', message: `Subscribed to ${listing?.coinName || 'coin'}.` })
    } catch (err: unknown) {
      setSubscriptions((prev) => {
        const next = new Set(prev)
        next.delete(listingId)
        return next
      })
      addToast({ variant: 'error', message: (err as { message?: string }).message || 'Failed to subscribe.' })
    }
  }, [listings, addToast])

  const handleUnsubscribe = useCallback(async (listingId: string) => {
    setSubscriptions((prev) => {
      const next = new Set(prev)
      next.delete(listingId)
      return next
    })
    try {
      await unsubscribe(listingId)
      const listing = listings.find((l) => l.id === listingId)
      addToast({ variant: 'success', message: `Unsubscribed from ${listing?.coinName || 'coin'}.` })
    } catch (err: unknown) {
      setSubscriptions((prev) => new Set(prev).add(listingId))
      addToast({ variant: 'error', message: (err as { message?: string }).message || 'Failed to unsubscribe.' })
    }
  }, [listings, addToast])

  const filteredListings = useMemo(() => {
    let result = listings
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      result = listings.filter(
        (l) => l.coinSymbol.toLowerCase().includes(q) || l.coinName.toLowerCase().includes(q)
      )
    }
    return result
  }, [listings, searchQuery])

  const sortedListings = useMemo(() => {
    const sorted = [...filteredListings]
    switch (sortBy) {
      case 'subscribers':
        sorted.sort((a, b) => b.subscriberCount - a.subscriberCount)
        break
      case 'change':
        sorted.sort((a, b) => {
          const aPct = Math.abs(priceMapRef.current.get(a.id)?.changePercent ?? 0)
          const bPct = Math.abs(priceMapRef.current.get(b.id)?.changePercent ?? 0)
          return bPct - aPct
        })
        break
      case 'alpha':
        sorted.sort((a, b) => a.coinSymbol.localeCompare(b.coinSymbol))
        break
    }
    return sorted
  }, [filteredListings, sortBy])

  const nonMatchingIds = useMemo(() => {
    if (!searchQuery) return new Set<string>()
    const q = searchQuery.toLowerCase()
    return new Set(listings.filter((l) => !l.coinSymbol.toLowerCase().includes(q) && !l.coinName.toLowerCase().includes(q)).map((l) => l.id))
  }, [listings, searchQuery])

  return (
    <div className="world-screen">
      <Navbar />
      <div className="page-layout">
        <div className="world-screen__header">
          <div>
            <h1 className="world-screen__title">Live Market</h1>
            <p className="world-screen__subtitle">{eventCount.toLocaleString()} price updates this session</p>
          </div>
          <ConnectionStatus status={status} />
        </div>

        {status === 'reconnecting' && (
          <div className="world-screen__banner">
            Connection lost — prices may be stale. Reconnecting...
          </div>
        )}

        <div className="world-screen__controls">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search coins..."
          />
          <SortDropdown options={sortOptions} value={sortBy} onChange={setSortBy} />
        </div>

        {loading ? (
          <div className="world-screen__grid">
            {Array.from({ length: 6 }).map((_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        ) : fetchError ? (
          <InlineError message="Failed to load listings. Retry?" onRetry={() => window.location.reload()} />
        ) : listings.length === 0 ? (
          <EmptyState
            icon={
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none" opacity="0.3">
                <rect x="4" y="14" width="8" height="24" rx="2" stroke="#888" strokeWidth="2"/>
                <rect x="16" y="8" width="8" height="30" rx="2" stroke="#888" strokeWidth="2"/>
                <rect x="28" y="18" width="8" height="20" rx="2" stroke="#888" strokeWidth="2"/>
                <rect x="40" y="10" width="8" height="28" rx="2" stroke="#888" strokeWidth="2"/>
              </svg>
            }
            headline="No active listings yet"
            subtext={isAuthenticated ? 'Create your first listing and go live.' : 'Be the first to list your coin.'}
            action={
              isAuthenticated ? (
                <Link to="/dashboard/listings" className="btn btn--filled">Create Listing</Link>
              ) : (
                <Link to="/register" className="btn btn--filled">Get Started</Link>
              )
            }
          />
        ) : (
          <div className="world-screen__grid">
            {sortedListings.map((listing) => (
              <div
                key={listing.id}
                className={`listing-card-wrapper ${nonMatchingIds.has(listing.id) ? 'listing-card-wrapper--faded' : ''}`}
              >
                <ListingCard
                  listing={listing}
                  priceEvent={priceMap.get(listing.id)}
                  isSubscribed={subscriptions.has(listing.id)}
                  isAuthenticated={isAuthenticated}
                  onSubscribe={handleSubscribe}
                  onUnsubscribe={handleUnsubscribe}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
