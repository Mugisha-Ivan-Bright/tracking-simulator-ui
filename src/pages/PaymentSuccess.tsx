import { useState, useEffect, useRef, useCallback } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'
import { getListing } from '../api/listings.ts'
import { Spinner } from '../components/ui/Spinner.tsx'
import { Button } from '../components/ui/Button.tsx'
import type { Listing } from '../types/api.ts'

type PageState = 'polling' | 'success' | 'timeout' | 'error'

export function PaymentSuccess() {
  useDocumentTitle('Activating Listing — CryptoTracker')
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const listingId = searchParams.get('listingId')
  const [state, setState] = useState<PageState>('polling')
  const [attempt, setAttempt] = useState(1)
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearTimers = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current)
      pollingRef.current = null
    }
    if (redirectTimerRef.current) {
      clearTimeout(redirectTimerRef.current)
      redirectTimerRef.current = null
    }
  }, [])

  const startPolling = useCallback(() => {
    clearTimers()
    setAttempt(1)
    setState('polling')

    if (!listingId) {
      setState('error')
      return
    }

    let count = 0
    const poll = () => {
      count++
      setAttempt(count)
      getListing(listingId)
        .then((listing: Listing) => {
          if (listing.status === 'ACTIVE') {
            clearTimers()
            setState('success')
            redirectTimerRef.current = setTimeout(() => {
              navigate('/dashboard/listings')
            }, 2000)
          } else if (count >= 10) {
            clearTimers()
            setState('timeout')
          }
        })
        .catch((err: unknown) => {
          const apiErr = err as { status?: number }
          if (apiErr.status !== 404) {
            clearTimers()
            setState('error')
          } else if (count >= 10) {
            clearTimers()
            setState('timeout')
          }
        })
    }

    pollingRef.current = setInterval(poll, 2000)
    poll()
  }, [listingId, navigate, clearTimers])

  useEffect(() => {
    startPolling()
    return clearTimers
  }, [startPolling, clearTimers])

  return (
    <div className="payment-status">
      <div className="payment-status__logo">CryptoTracker</div>
      <div className="payment-status__card card">
        {state === 'polling' && (
          <>
            <Spinner size={36} />
            <h2 className="payment-status__headline">Activating your listing...</h2>
            <p className="payment-status__subtext">
              This usually takes a few seconds. Please don't close this tab.
            </p>
            <p className="payment-status__attempt">Attempt {attempt} of 10</p>
          </>
        )}

        {state === 'success' && (
          <>
            <div className="payment-status__checkmark">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                <circle cx="24" cy="24" r="22" stroke="#4ade80" strokeWidth="3" className="checkmark-circle" />
                <path d="M14 24L21 31L34 17" stroke="#4ade80" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="checkmark-path" />
              </svg>
            </div>
            <h2 className="payment-status__headline">You're live!</h2>
            <p className="payment-status__subtext">
              Your listing is now broadcasting on the world screen.
            </p>
            <Button onClick={() => navigate('/dashboard/listings')}>Go to Dashboard</Button>
          </>
        )}

        {state === 'timeout' && (
          <>
            <div className="payment-status__icon">\u23F3</div>
            <h2 className="payment-status__headline">Taking longer than expected</h2>
            <p className="payment-status__subtext">
              Your payment was received. Listing activation may take 1–2 minutes to propagate.
            </p>
            <div className="payment-status__actions">
              <Button onClick={startPolling}>Check Again</Button>
              <Button variant="ghost" onClick={() => navigate('/dashboard/listings')}>Go to Dashboard</Button>
            </div>
          </>
        )}

        {state === 'error' && (
          <>
            <div className="payment-status__icon payment-status__icon--error">\u2717</div>
            <h2 className="payment-status__headline">Something went wrong</h2>
            <p className="payment-status__subtext">
              Your payment may have been processed. Please check your dashboard before trying again.
            </p>
            <Button onClick={() => navigate('/dashboard/listings')}>Go to Dashboard</Button>
          </>
        )}
      </div>

      <style>{`
        @keyframes draw-check {
          to { stroke-dashoffset: 0; }
        }
        .checkmark-circle { stroke-dasharray: 138; stroke-dashoffset: 138; animation: draw-check 600ms ease forwards; }
        .checkmark-path { stroke-dasharray: 48; stroke-dashoffset: 48; animation: draw-check 600ms ease 200ms forwards; }
      `}</style>
    </div>
  )
}
