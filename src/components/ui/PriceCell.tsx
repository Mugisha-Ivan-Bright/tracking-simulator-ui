import { useEffect, useRef, useState, memo } from 'react'
import { formatPrice, formatChange, formatPercent } from '../../utils/format.ts'

type PriceCellProps = {
  price: number
  change: number
  changePercent: number
}

export const PriceCell = memo(function PriceCell({ price, change, changePercent }: PriceCellProps) {
  const [flash, setFlash] = useState<'up' | 'down' | null>(null)
  const prevPriceRef = useRef(price)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const latestPriceRef = useRef(price)

  useEffect(() => {
    latestPriceRef.current = price
  }, [price])

  useEffect(() => {
    const prev = prevPriceRef.current
    if (prev !== price) {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
      debounceRef.current = setTimeout(() => {
        const direction = latestPriceRef.current > prevPriceRef.current ? 'up' : 'down'
        setFlash(direction)
        prevPriceRef.current = latestPriceRef.current
      }, 150)
    }
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [price])

  const isUp = change >= 0
  const arrow = isUp ? '\u2191' : '\u2193'

  return (
    <div className={`price-cell ${flash ? `price-cell--flash-${flash}` : ''}`}
      onAnimationEnd={() => setFlash(null)}
    >
      <div className="price-cell__value">
        {formatPrice(price)}
      </div>
      <div className={`price-cell__change ${isUp ? 'price-cell--up' : 'price-cell--down'}`}>
        <span>{arrow} {formatChange(change)}</span>
        <span className="price-cell__percent">({formatPercent(changePercent)})</span>
      </div>
    </div>
  )
})
