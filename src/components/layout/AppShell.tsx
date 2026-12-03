import { Suspense, useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { toast } from 'sonner'
import { SidebarNav } from './SidebarNav'
import { Topbar } from './Topbar'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { findNav } from '@/config/nav'
import { useApp, hasUnsaved } from '@/store/useApp'
import { usePermissions } from '@/store/hooks'

/** Kerangka halaman: sidebar kiri, topbar dan konten di kanan. */
export function AppShell() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { isAdmin } = usePermissions()
  const notice = useApp((s) => s.notice)

  useEffect(() => setOpen(false), [pathname])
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

  const found = findNav(pathname.slice(1))
  if (!found || (found.item.adminOnly && !isAdmin)) return <Navigate to="/dashboard" replace />

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="no-print sticky top-0 hidden h-dvh border-r bg-background lg:block">
        <SidebarNav />
      </aside>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent side="left" className="p-0" aria-describedby={undefined}>
          <DialogTitle className="sr-only">Menu</DialogTitle>
          <DialogDescription className="sr-only">Navigasi utama</DialogDescription>
          <SidebarNav onNavigate={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
      <div className="min-w-0">
        <Topbar onMenu={() => setOpen(true)} />
        <main className="mx-auto w-full max-w-7xl px-4 py-6 lg:px-8">
          <Suspense fallback={<div className="h-40" />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
