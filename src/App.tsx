import { useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { LoaderCircle } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { LoginPage } from '@/features/auth/LoginPage'
import { routes } from '@/routes'
import { useApp } from '@/store/useApp'

export default function App() {
  const phase = useApp((s) => s.phase)
  useEffect(() => void useApp.getState().init(), [])

  return (
    <>
      {phase === 'boot' ? (
        <div className="grid min-h-dvh place-items-center text-muted-foreground">
          <LoaderCircle className="size-6 animate-spin" aria-label="Memuat" />
        </div>
      ) : phase === 'out' ? (
        <LoginPage />
      ) : (
        <HashRouter>
          <Routes>
            <Route element={<AppShell />}>
              {routes.map((r) => (
                <Route key={r.path} path={r.path} element={r.element} />
              ))}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Route>
          </Routes>
        </HashRouter>
      )}
      <Toaster position="top-right" richColors closeButton />
    </>
  )
}
