import { create } from 'zustand'
import type { AuthState, AuthActions } from '../types/auth.ts'

type AuthStore = AuthState & AuthActions

export const useAuthStore = create<AuthStore>((set) => ({
  accessToken: null,
  userId: null,
  role: null,
  isAuthenticated: false,
  isInitializing: true,
  setAuth: (accessToken, userId, role) =>
    set({ accessToken, userId, role, isAuthenticated: true, isInitializing: false }),
  clearAuth: () =>
    set({ accessToken: null, userId: null, role: null, isAuthenticated: false, isInitializing: false }),
  setInitializing: (value) => set({ isInitializing: value }),
  setRole: (role) => set({ role }),
}))
