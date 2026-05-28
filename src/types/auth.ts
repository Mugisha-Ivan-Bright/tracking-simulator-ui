export type AuthState = {
  accessToken: string | null
  userId: string | null
  role: 'SUBSCRIBER' | 'LISTER' | null
  isAuthenticated: boolean
  isInitializing: boolean
}

export type AuthActions = {
  setAuth: (accessToken: string, userId: string, role: 'SUBSCRIBER' | 'LISTER') => void
  clearAuth: () => void
  setInitializing: (value: boolean) => void
  setRole: (role: 'SUBSCRIBER' | 'LISTER') => void
}
