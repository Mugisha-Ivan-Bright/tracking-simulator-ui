import { useEffect, useRef, useCallback, useState } from 'react'
import { calculateBackoff } from '../utils/backoff.ts'

type ConnectionStatus = 'connected' | 'reconnecting' | 'disconnected'

type UseSSEOptions = {
  url: string
  onMessage: (event: MessageEvent) => void
  onReconnect?: () => void
  enabled?: boolean
}

export function useSSE({ url, onMessage, onReconnect, enabled = true }: UseSSEOptions) {
  const [status, setStatus] = useState<ConnectionStatus>('disconnected')
  const [backoffCount, setBackoffCount] = useState(0)
  const esRef = useRef<EventSource | null>(null)
  const mountedRef = useRef(true)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const onMessageRef = useRef(onMessage)
  onMessageRef.current = onMessage

  const cleanup = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
    if (esRef.current) {
      esRef.current.close()
      esRef.current = null
    }
  }, [])

  const connect = useCallback(() => {
    if (!mountedRef.current || !enabled) return
    cleanup()

    const es = new EventSource(url)
    esRef.current = es

    es.onmessage = (event) => {
      if (!mountedRef.current) return
      setStatus('connected')
      setBackoffCount(0)
      onMessageRef.current(event)
    }

    es.onerror = () => {
      if (!mountedRef.current) return
      es.close()
      esRef.current = null
      setStatus('reconnecting')
      setBackoffCount((prev) => {
        const next = prev + 1
        const delay = calculateBackoff(next)
        if (document.hidden) {
          return next
        }
        timeoutRef.current = setTimeout(() => {
          if (mountedRef.current) {
            onReconnect?.()
            connect()
          }
        }, delay)
        return next
      })
    }
  }, [url, enabled, cleanup, onReconnect])

  useEffect(() => {
    mountedRef.current = true
    if (enabled) {
      connect()
    }
    return () => {
      mountedRef.current = false
      cleanup()
    }
  }, [enabled, connect, cleanup])

  useEffect(() => {
    const handleVisibility = () => {
      if (!document.hidden && enabled) {
        if (!esRef.current || esRef.current.readyState === EventSource.CLOSED) {
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current)
            timeoutRef.current = null
          }
          setBackoffCount(0)
          connect()
        }
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [enabled, connect])

  return { status, backoffCount }
}
