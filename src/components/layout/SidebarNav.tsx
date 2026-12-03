import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { ChevronDown, LogOut, RefreshCw } from 'lucide-react'
import { Brand } from './Brand'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { navFor } from '@/config/nav'
import { initials } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useApp } from '@/store/useApp'
import { usePermissions } from '@/store/hooks'
import { toast } from 'sonner'

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const user = useApp((s) => s.user)!
  const nama = useApp((s) => s.data?.cfg.nama)
  const { isAdmin } = usePermissions()
  const groups = navFor(isAdmin)
  const current = useLocation().pathname.replace(/^\//, '')
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const isOpen = (g: (typeof groups)[number]) => open[g.label!] ?? g.items.some((i) => i.path === current)

  return (
    <div className="flex h-full flex-col">
      <div className="px-4 py-4">
        <Brand subtitle={nama} />
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-3" aria-label="Menu utama">
        {groups.map((g, i) => {
          const items = g.items.map((it) => (
            <NavLink
              key={it.path}
              to={'/' + it.path}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors',
                  g.label && 'ml-4 border-l pl-3',
                  isActive ? 'bg-accent font-medium text-accent-foreground' : 'text-foreground/80 hover:bg-accent/50 hover:text-foreground',
                )
              }
            >
              {!g.label && <it.icon className="size-4 shrink-0 text-primary" />}
              <span className="truncate">{it.title}</span>
            </NavLink>
          ))
          if (!g.label) return <div key={i} className="mb-1">{items}</div>
          const o = isOpen(g)
          const Icon = g.icon!
          return (
            <div key={i} className="mb-1">
              <button
                type="button"
                aria-expanded={o}
                onClick={() => setOpen((v) => ({ ...v, [g.label!]: !o }))}
                className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-foreground/80 transition-colors hover:bg-accent/50 hover:text-foreground"
              >
                <Icon className="size-4 shrink-0 text-muted-foreground" />
                <span className="flex-1 text-left">{g.label}</span>
                <ChevronDown className={cn('size-4 text-muted-foreground transition-transform', !o && '-rotate-90')} />
              </button>
              {o && <div className="mt-0.5">{items}</div>}
            </div>
          )
        })}
      </nav>
      <div className="border-t p-3">
        <div className="flex items-center gap-2.5 px-1 pb-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">{initials(user.nama)}</div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user.nama}</p>
            <Badge variant="neutral" className="mt-0.5 px-2 py-0">{user.role}</Badge>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={async () => ((await useApp.getState().reload()) ? toast.success('Data dimuat ulang') : toast.error('Tunggu sampai perubahan tersimpan'))}
          >
            <RefreshCw /> Muat ulang
          </Button>
          <Button variant="outline" size="sm" onClick={() => useApp.getState().logout()}>
            <LogOut /> Keluar
          </Button>
        </div>
      </div>
    </div>
  )
}
