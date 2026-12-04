import { Suspense, useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { toast } from 'sonner'
import { Crumbs } from './Crumbs'
import { Header } from './Header'
import { findNav } from '@/config/nav'
import { useApp, hasUnsaved } from '@/store/useApp'
import { usePermissions } from '@/store/hooks'

/** Kerangka halaman: header di atas, konten di bawahnya. Menu ada di dashboard. */
export function AppShell() {
  const { pathname } = useLocation()
  const { isAdmin } = usePermissions()
  const notice = useApp((s) => s.notice)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  useEffect(() => {
    if (notice) {
      toast.warning(notice, { duration: 8000 })
      useApp.getState().clearNotice()
    }
  }, [notice])
  useEffect(() => {
    const id = setInterval(() => useApp.getState().poll(), 15000)
    const vis = () => !document.hidden && useApp.getState().poll()
    const bye = (e: BeforeUnloadEvent) => {
      if (hasUnsaved()) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    document.addEventListener('visibilitychange', vis)
    window.addEventListener('beforeunload', bye)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', vis)
      window.removeEventListener('beforeunload', bye)
    }
  }, [])

  const path = pathname.slice(1)
  const found = findNav(path)
  if (found?.item.adminOnly && !isAdmin) return <Navigate to="/dashboard" replace />

  return (
    <div className="min-h-dvh">
      <Header />
      <main className="mx-auto w-full max-w-7xl px-4 py-6 lg:px-8">
        {found && <Crumbs group={found.group} page={found.item.title} />}
        <Suspense fallback={<div className="h-40" />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  )
}
