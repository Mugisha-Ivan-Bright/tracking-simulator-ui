import { useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'
import { useToastStore } from '../store/toast.ts'
import { createPaymentSession } from '../api/payments.ts'
import { Button } from '../components/ui/Button.tsx'

export function PaymentCancel() {
  useDocumentTitle('Payment Cancelled — CryptoTracker')
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const addToast = useToastStore((s) => s.add)

  const listingId = searchParams.get('listingId')
  const [loading, setLoading] = useState(false)

  const handleTryAgain = async () => {
    if (!listingId) return
    setLoading(true)
    try {
      const session = await createPaymentSession(listingId)
      addToast({ variant: 'info', message: 'Redirecting to checkout...', persistent: true })
      setTimeout(() => {
        window.location.href = session.checkoutUrl
      }, 800)
    } catch (err: unknown) {
      addToast({ variant: 'error', message: (err as { message?: string }).message || 'Failed to create session.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="payment-status">
      <div className="payment-status__logo">CryptoTracker</div>
      <div className="payment-status__card card">
        <div className="payment-status__icon">\u2717</div>
        <h2 className="payment-status__headline">Payment cancelled</h2>
        <p className="payment-status__subtext">
          No charge was made. Your listing has been saved as a draft — you can complete payment anytime.
        </p>
        <div className="payment-status__actions">
          <Button onClick={() => navigate('/dashboard/listings')}>Back to Dashboard</Button>
          {listingId && (
            <Button variant="ghost" onClick={handleTryAgain} loading={loading} disabled={loading}>
              Try Again
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
