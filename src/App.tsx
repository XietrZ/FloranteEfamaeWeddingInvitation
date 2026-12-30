import { useEffect, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { DemoModeBanner } from './components/DemoModeBanner'
import { WeddingBackground } from './components/WeddingBackground'
import { AuthProvider } from './hooks/useAuth'
import { ensureDemoStore } from './lib/demo'
import { isDemoMode } from './lib/firebase'
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage'
import { AdminLoginPage } from './pages/admin/AdminLoginPage'
import { HomePage } from './pages/HomePage'
import { InvitePage } from './pages/InvitePage'

function DemoBootstrap({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (isDemoMode) ensureDemoStore()
  }, [])
  return children
}

function AppChrome({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const isGuestInvite = pathname === '/' || pathname.startsWith('/invite/')

  return (
    <>
      {/* Guest pages: ginkgo emboss outside the burnt frame; admin keeps its backdrop */}
      {isGuestInvite ? (
        <div className="invite-page-backdrop pointer-events-none fixed inset-0 -z-10" aria-hidden />
      ) : (
        <WeddingBackground />
      )}
      <DemoModeBanner />
      {children}
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <DemoBootstrap>
          <AppChrome>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/invite/:token" element={<InvitePage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AppChrome>
        </DemoBootstrap>
      </BrowserRouter>
    </AuthProvider>
  )
}
