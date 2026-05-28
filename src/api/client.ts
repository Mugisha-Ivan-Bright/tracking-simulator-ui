import { useAuthStore } from '../store/auth.ts'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

let refreshPromise: Promise<boolean> | null = null

async function attemptRefresh(): Promise<boolean> {
  const refreshToken = localStorage.getItem('refreshToken')
  if (!refreshToken) return false

  try {
    const res = await fetch(`${BASE_URL}/api/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })
    if (!res.ok) return false
    const data = await res.json()
    const store = useAuthStore.getState()
    localStorage.setItem('refreshToken', data.refreshToken)
    store.setAuth(data.accessToken, data.userId, data.role)
    return true
  } catch {
    return false
  }
}

async function handleLogoutFromClient() {
  const store = useAuthStore.getState()
  const refreshToken = localStorage.getItem('refreshToken')
  try {
    await fetch(`${BASE_URL}/api/auth/logout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })
  } catch {
    // fire and forget
  }
  localStorage.removeItem('refreshToken')
  store.clearAuth()
}

export type ApiOptions = {
  method?: string
  body?: unknown
  headers?: Record<string, string>
}

export async function apiRequest<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const store = useAuthStore.getState()
  const headers: Record<string, string> = {
    ...options.headers,
  }
  if (options.body) {
    headers['Content-Type'] = 'application/json'
  }
  if (store.accessToken) {
    headers['Authorization'] = `Bearer ${store.accessToken}`
  }

  let res = await fetch(`${BASE_URL}${path}`, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  })

  if (res.status === 401) {
    if (!refreshPromise) {
      refreshPromise = attemptRefresh().finally(() => {
        refreshPromise = null
      })
    }
    const refreshed = await refreshPromise
    if (refreshed) {
      const newStore = useAuthStore.getState()
      headers['Authorization'] = `Bearer ${newStore.accessToken}`
      res = await fetch(`${BASE_URL}${path}`, {
        method: options.method || 'GET',
        headers,
        body: options.body ? JSON.stringify(options.body) : undefined,
      })
    } else {
      handleLogoutFromClient()
      throw new Error('Session expired')
    }
  }

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({
      status: res.status,
      error: res.statusText,
      message: 'An unexpected error occurred',
      path,
      timestamp: new Date().toISOString(),
    }))
    throw errorBody
  }

  return res.json() as Promise<T>
}
