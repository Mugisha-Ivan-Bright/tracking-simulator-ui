import { useRef, useCallback, useState } from 'react'
import type { PriceEvent } from '../types/api.ts'

export function usePriceMap() {
  const mapRef = useRef<Map<string, PriceEvent>>(new Map())
  const [version, setVersion] = useState(0)

  const update = useCallback((event: PriceEvent) => {
    mapRef.current.set(event.listingId, event)
    setVersion((v) => v + 1)
  }, [])

  const get = useCallback((listingId: string): PriceEvent | undefined => {
    return mapRef.current.get(listingId)
  }, [])

  const getAll = useCallback((): Map<string, PriceEvent> => {
    return new Map(mapRef.current)
  }, [])

  const clear = useCallback(() => {
    mapRef.current.clear()
    setVersion(0)
  }, [])

  return { update, get, getAll, clear, version }
}
