import { useLocation } from 'react-router-dom'
import { AlertCircle, Check, LoaderCircle, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { findNav } from '@/config/nav'
import { useApp } from '@/store/useApp'
import { cn } from '@/lib/utils'

function SaveStatus() {
  const save = useApp((s) => s.save)
  const msg = useApp((s) => s.saveMsg)
  const canSave = useApp((s) => s.user?.role !== 'Pimpinan')
  if (!canSave) return <span className="text-xs text-muted-foreground">Mode lihat saja</span>
  if (save === 'idle') return null
  const Icon = save === 'saving' ? LoaderCircle : save === 'saved' ? Check : AlertCircle
  return (
    <span className={cn('flex items-center gap-1.5 text-xs', save === 'error' ? 'text-destructive' : 'text-muted-foreground')} role="status">
      <Icon className={cn('size-3.5', save === 'saving' && 'animate-spin')} />
      <span className="hidden sm:inline">{msg}</span>
    </span>
  )
}

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const { pathname } = useLocation()
  const nav = findNav(pathname.slice(1))
  return (
    <header className="no-print sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur lg:px-8">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onMenu} aria-label="Buka menu">
        <Menu />
      </Button>
      <div className="flex min-w-0 flex-1 items-center gap-2 text-sm">
        {nav?.group && <span className="hidden text-muted-foreground sm:inline">{nav.group}</span>}
        {nav?.group && <span className="hidden text-muted-foreground sm:inline">/</span>}
        <span className="truncate font-medium">{nav?.item.title}</span>
      </div>
      <SaveStatus />
    </header>
  )
}
