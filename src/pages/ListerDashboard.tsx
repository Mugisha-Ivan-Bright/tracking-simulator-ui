import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'
import { useAuthStore } from '../store/auth.ts'
import { useToastStore } from '../store/toast.ts'
import { getMyListings, updateListing, deleteListing } from '../api/listings.ts'
import { getMySubscriptions } from '../api/subscriptions.ts'
import { createPaymentSession } from '../api/payments.ts'
import { Navbar } from '../components/layout/Navbar.tsx'
import { PageLayout } from '../components/layout/PageLayout.tsx'
import { Card } from '../components/ui/Card.tsx'
import { StatusBadge } from '../components/ui/StatusBadge.tsx'
import { Button } from '../components/ui/Button.tsx'
import { Modal } from '../components/ui/Modal.tsx'
import { ConfirmInline } from '../components/ui/ConfirmInline.tsx'
import { ListingCardSkeleton } from '../components/ui/SkeletonLoader.tsx'
import { EmptyState } from '../components/ui/EmptyState.tsx'
import { CreateListingForm } from '../components/forms/CreateListingForm.tsx'
import type { Listing } from '../types/api.ts'

export function ListerDashboard() {
  useDocumentTitle('My Listings — CryptoTracker')

  const { isAuthenticated } = useAuthStore()
  const addToast = useToastStore((s) => s.add)

  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [editDesc, setEditDesc] = useState('')
  const [editing, setEditing] = useState(false)
  const [suspendId, setSuspendId] = useState<string | null>(null)
  const [suspending, setSuspending] = useState(false)
  const [payingId, setPayingId] = useState<string | null>(null)
  const [hasSubs, setHasSubs] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) return
    setLoading(true)
    Promise.all([
      getMyListings(),
      getMySubscriptions().then((subs) => setHasSubs(subs.length > 0)).catch(() => {}),
    ])
      .then(([data]) => {
        setListings(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [isAuthenticated])

  const handleCreateSuccess = useCallback((listing: Listing) => {
    setModalOpen(false)
    setListings((prev) => [listing, ...prev])
    addToast({ variant: 'success', message: 'Listing created. Complete payment to go live.' })
  }, [addToast])

  const handleEditStart = useCallback((listing: Listing) => {
    setEditId(listing.id)
    setEditDesc(listing.description || '')
  }, [])

  const handleEditSave = useCallback(async (id: string) => {
    setEditing(true)
    try {
      const updated = await updateListing(id.toString(), { description: editDesc })
      setListings((prev) => prev.map((l) => (l.id === updated.id ? updated : l)))
      setEditId(null)
      addToast({ variant: 'success', message: 'Changes saved.' })
    } catch (err: unknown) {
      addToast({ variant: 'error', message: (err as { message?: string }).message || 'Failed to update.' })
    } finally {
      setEditing(false)
    }
  }, [editDesc, addToast])

  const handleSuspendConfirm = useCallback(async (id: string) => {
    setSuspending(true)
    try {
      await deleteListing(id)
      setListings((prev) =>
        prev.map((l) => (l.id === id ? { ...l, status: 'SUSPENDED' as const } : l))
      )
      setSuspendId(null)
      addToast({ variant: 'success', message: 'Listing suspended.' })
    } catch (err: unknown) {
      setSuspendId(null)
      addToast({ variant: 'error', message: (err as { message?: string }).message || 'Failed to suspend.' })
    } finally {
      setSuspending(false)
    }
  }, [addToast])

  const handlePay = useCallback(async (listingId: string) => {
    setPayingId(listingId)
    try {
      const session = await createPaymentSession(listingId)
      addToast({ variant: 'info', message: 'Redirecting to checkout...', persistent: true })
      setTimeout(() => {
        window.location.href = session.checkoutUrl
      }, 800)
    } catch (err: unknown) {
      setPayingId(null)
      addToast({ variant: 'error', message: (err as { message?: string }).message || 'Payment session failed.' })
    }
  }, [addToast])

  return (
    <div className="lister-dashboard">
      <Navbar />
      <PageLayout>
        <div className="dashboard__header">
          <div>
            <h1 className="dashboard__title">My Listings</h1>
            <p className="dashboard__subtitle">Manage your active listings</p>
          </div>
          <div className="dashboard__header-actions">
            {hasSubs && (
              <Link to="/dashboard/subscriptions" className="btn btn--ghost btn--sm">
                My Watchlist \u2192
              </Link>
            )}
            <Button onClick={() => setModalOpen(true)}>+ New Listing</Button>
          </div>
        </div>

        {loading ? (
          <div className="dashboard__grid">
            {Array.from({ length: 3 }).map((_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <EmptyState
            headline="You haven't listed any coins yet"
            subtext="Create your first listing and start broadcasting prices in real time."
            action={
              <Button onClick={() => setModalOpen(true)}>+ Create Listing</Button>
            }
          />
        ) : (
          <div className="dashboard__grid">
            {listings.map((listing) => (
              <Card key={listing.id} className="listing-card">
                <div className="listing-card__header">
                  <div>
                    <span className="listing-card__symbol">{listing.coinSymbol}</span>
                    <span className="listing-card__name">{listing.coinName}</span>
                  </div>
                  <StatusBadge status={listing.status} />
                </div>

                {editId === listing.id ? (
                  <div className="listing-card__edit">
                    <textarea
                      className="auth-form__input auth-form__textarea"
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value.slice(0, 500))}
                      rows={3}
                      maxLength={500}
                    />
                    <div className="listing-card__edit-actions">
                      <Button onClick={() => handleEditSave(listing.id)} loading={editing}>Save</Button>
                      <Button variant="ghost" onClick={() => setEditId(null)}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <p className="listing-card__desc">{listing.description || 'No description'}</p>
                )}

                <div className="listing-card__meta">
                  <span>{listing.subscriberCount} subscribers</span>
                  <span>Listed {new Date(listing.createdAt).toLocaleDateString()}</span>
                  {listing.activatedAt && (
                    <span>Live since {new Date(listing.activatedAt).toLocaleDateString()}</span>
                  )}
                </div>

                <div className="listing-card__actions">
                  {!editId && (
                    <button className="listing-card__action-btn" onClick={() => handleEditStart(listing)} title="Edit">
                      \u270F
                    </button>
                  )}
                  {listing.status === 'ACTIVE' && (
                    <button className="listing-card__action-btn" onClick={() => setSuspendId(listing.id)} title="Suspend">
                      \u23F8
                    </button>
                  )}
                  {listing.status === 'PENDING_PAYMENT' && (
                    <Button onClick={() => handlePay(listing.id)} loading={payingId === listing.id}>
                      Pay to Activate
                    </Button>
                  )}
                </div>

                {suspendId === listing.id && (
                  <ConfirmInline
                    message="Suspend this listing? It will be removed from the world screen immediately."
                    onConfirm={() => handleSuspendConfirm(listing.id)}
                    onCancel={() => setSuspendId(null)}
                    loading={suspending}
                  />
                )}
              </Card>
            ))}
          </div>
        )}
      </PageLayout>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Listing">
        <CreateListingForm onSuccess={handleCreateSuccess} />
      </Modal>
    </div>
  )
}
