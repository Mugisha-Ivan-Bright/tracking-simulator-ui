import { useEffect, useRef, useCallback, useState } from 'react'
import { calculateBackoff } from '../utils/backoff.ts'
import { useAuthStore } from '../store/auth.ts'

type ConnectionStatus = 'connected' | 'reconnecting' | 'disconnected'

type UseWebSocketOptions = {
  url: string
  onMessage: (event: MessageEvent) => void
  enabled?: boolean
}

export function useWebSocket({ url, onMessage, enabled = true }: UseWebSocketOptions) {
  const [status, setStatus] = useState<ConnectionStatus>('disconnected')
  const wsRef = useRef<WebSocket | null>(null)
  const mountedRef = useRef(true)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const attemptRef = useRef(0)
  const onMessageRef = useRef(onMessage)
  onMessageRef.current = onMessage

  const cleanup = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
    if (wsRef.current) {
      wsRef.current.onclose = null
      wsRef.current.onerror = null
      wsRef.current.onmessage = null
      wsRef.current.close()
      wsRef.current = null
    }
  }, [])

  const connect = useCallback(() => {
    if (!mountedRef.current || !enabled) return
    cleanup()
    setStatus('reconnecting')

    const store = useAuthStore.getState()
    const accessToken = store.accessToken
    if (!accessToken) return

    const wsUrl = `${url}?token=${accessToken}`
    const ws = new WebSocket(wsUrl)
    wsRef.current = ws

    ws.onopen = () => {
      if (!mountedRef.current) { ws.close(); return }
      setStatus('connected')
      attemptRef.current = 0
    }

    ws.onmessage = (event) => {
      if (mountedRef.current) {
        onMessageRef.current(event)
      }
    }

    ws.onclose = () => {
      if (!mountedRef.current) return
      wsRef.current = null
      setStatus('reconnecting')

      if (document.hidden) return

      const delay = calculateBackoff(attemptRef.current)
      attemptRef.current++
      timeoutRef.current = setTimeout(() => {
        if (mountedRef.current) {
          connect()
        }
      }, delay)
    }

    ws.onerror = () => {
      ws.close()
    }
  }, [url, enabled, cleanup])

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
        const isClosed = !wsRef.current || wsRef.current.readyState === WebSocket.CLOSED || wsRef.current.readyState === WebSocket.CLOSING
        if (isClosed) {
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current)
            timeoutRef.current = null
          }
          attemptRef.current = 0
          connect()
        }
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [enabled, connect])

  return { status }
}
