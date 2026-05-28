import { useRef, useCallback } from 'react'

export function useBackoff() {
  const attemptRef = useRef(0)

  const getDelay = useCallback(() => {
    const a = attemptRef.current
    if (a >= 5) return 30000
    return 1000 * Math.pow(2, a)
  }, [])

  const increment = useCallback(() => {
    attemptRef.current++
  }, [])

  const reset = useCallback(() => {
    attemptRef.current = 0
  }, [])

  return { getDelay, increment, reset, attempt: attemptRef }
}
