import { useState, useEffect } from 'react'
import { getCoins } from '../../api/coins.ts'
import { createListing } from '../../api/listings.ts'
import { Button } from '../ui/Button.tsx'
import { InlineError } from '../ui/InlineError.tsx'
import { SkeletonLoader } from '../ui/SkeletonLoader.tsx'
import type { Coin, Listing } from '../../types/api.ts'

type CreateListingFormProps = {
  onSuccess: (listing: Listing) => void
}

export function CreateListingForm({ onSuccess }: CreateListingFormProps) {
  const [coins, setCoins] = useState<Coin[]>([])
  const [coinsLoading, setCoinsLoading] = useState(true)
  const [coinsError, setCoinsError] = useState(false)
  const [selectedCoin, setSelectedCoin] = useState('')
  const [description, setDescription] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadCoins = () => {
    setCoinsLoading(true)
    setCoinsError(false)
    getCoins()
      .then((data) => {
        setCoins(data)
        setCoinsLoading(false)
      })
      .catch(() => {
        setCoinsError(true)
        setCoinsLoading(false)
      })
  }

  useEffect(() => {
    loadCoins()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    if (!selectedCoin) {
      setFormError('Please select a coin')
      return
    }
    setSubmitting(true)
    try {
      const listing = await createListing({
        coinSymbol: selectedCoin,
        description: description || undefined,
      })
      onSuccess(listing)
    } catch (err: unknown) {
      const apiErr = err as { message?: string }
      setFormError(apiErr.message || 'Failed to create listing')
    } finally {
      setSubmitting(false)
    }
  }

  const descLength = description.length

  return (
    <form className="create-listing-form" onSubmit={handleSubmit}>
      <div className="auth-form__field">
        <label htmlFor="coin-select" className="auth-form__label">Coin</label>
        {coinsLoading ? (
          <SkeletonLoader height={44} borderRadius="8px" />
        ) : coinsError ? (
          <InlineError message="Failed to load coins" onRetry={loadCoins} />
        ) : (
          <select
            id="coin-select"
            className="auth-form__input auth-form__select"
            value={selectedCoin}
            onChange={(e) => setSelectedCoin(e.target.value)}
            disabled={submitting}
          >
            <option value="">Select a coin...</option>
            {coins.map((c) => (
              <option key={c.symbol} value={c.symbol}>
                {c.symbol} — {c.name}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="auth-form__field">
        <label htmlFor="listing-desc" className="auth-form__label">Description (optional)</label>
        <textarea
          id="listing-desc"
          className={`auth-form__input auth-form__textarea ${descLength > 480 ? 'auth-form__input--error' : ''} ${descLength > 400 ? 'auth-form__input--warn' : ''}`}
          value={description}
          onChange={(e) => setDescription(e.target.value.slice(0, 500))}
          disabled={submitting}
          rows={3}
          maxLength={500}
        />
        <span className={`create-listing-form__counter ${descLength > 480 ? 'create-listing-form__counter--error' : descLength > 400 ? 'create-listing-form__counter--warn' : ''}`}>
          {descLength}/500
        </span>
      </div>

      {formError && <p className="auth-form__error-text form-error">{formError}</p>}

      <Button type="submit" loading={submitting} disabled={submitting || !selectedCoin}>
        Create Listing
      </Button>
    </form>
  )
}
