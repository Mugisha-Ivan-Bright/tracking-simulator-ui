import { create } from 'zustand'

export type ToastVariant = 'success' | 'error' | 'warning' | 'info'

export type Toast = {
  id: string
  variant: ToastVariant
  message: string
  duration?: number
  persistent?: boolean
}

type ToastStore = {
  toasts: Toast[]
  add: (toast: Omit<Toast, 'id'>) => string
  dismiss: (id: string) => void
}

const MAX_VISIBLE = 4

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  add: (toast) => {
    const id = generateId()
    const newToast: Toast = { ...toast, id }
    set((state) => {
      const toasts = [...state.toasts, newToast]
      if (toasts.length > MAX_VISIBLE) {
        toasts.shift()
      }
      return { toasts }
    })
    return id
  },
  dismiss: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }))
  },
}))
