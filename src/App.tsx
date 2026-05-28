import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/auth.ts'
import { useToastStore } from './store/toast.ts'
import { apiRequest } from './api/client.ts'
import { ErrorBoundary } from './components/errors/ErrorBoundary.tsx'
import { ToastContainer } from './components/ui/ToastContainer.tsx'
import { Spinner } from './components/ui/Spinner.tsx'
import { LandingPage } from './pages/LandingPage.tsx'
import { RegisterPage } from './pages/RegisterPage.tsx'
import { LoginPage } from './pages/LoginPage.tsx'
import { WorldScreen } from './pages/WorldScreen.tsx'
import { ListerDashboard } from './pages/ListerDashboard.tsx'
import { SubscriberDashboard } from './pages/SubscriberDashboard.tsx'
import { PaymentSuccess } from './pages/PaymentSuccess.tsx'
import { PaymentCancel } from './pages/PaymentCancel.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isInitializing } = useAuthStore()

  if (isInitializing) {
    return (
      <div className="app-loading">
        <Spinner size={36} />
      </div>
    )
  }

  if (!isAuthenticated) {
    const currentPath = window.location.pathname
    return <Navigate to={`/login?next=${encodeURIComponent(currentPath)}`} replace />
  }

  return <>{children}</>
}

function AppRoutes() {
  const { setAuth, clearAuth, setInitializing } = useAuthStore()
  const addToast = useToastStore((s) => s.add)

  useEffect(() => {
    const refreshToken = localStorage.getItem('refreshToken')
    if (!refreshToken) {
      setInitializing(false)
      return
    }

    apiRequest<{ accessToken: string; refreshToken: string; userId: string; role: 'SUBSCRIBER' | 'LISTER' }>(
      '/api/auth/refresh',
      { method: 'POST', body: { refreshToken } }
    )
      .then((data) => {
        localStorage.setItem('refreshToken', data.refreshToken)
        setAuth(data.accessToken, data.userId, data.role)
      })
      .catch(() => {
        localStorage.removeItem('refreshToken')
        clearAuth()
      })
  }, [setAuth, clearAuth, setInitializing, addToast])

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/world" element={<WorldScreen />} />
      <Route
        path="/dashboard/listings"
        element={
          <AuthGuard>
            <ListerDashboard />
          </AuthGuard>
        }
      />
      <Route
        path="/dashboard/subscriptions"
        element={
          <AuthGuard>
            <SubscriberDashboard />
          </AuthGuard>
        }
      />
      <Route path="/payment/success" element={<PaymentSuccess />} />
      <Route path="/payment/cancel" element={<PaymentCancel />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AppRoutes />
        <ToastContainer />
      </BrowserRouter>
    </ErrorBoundary>
  )
}
