import { NavLink } from 'react-router-dom'
import { LogOut, RefreshCw } from 'lucide-react'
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

  return (
    <div className="flex h-full flex-col">
      <div className="px-4 py-4">
        <Brand subtitle={nama} />
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-3" aria-label="Menu utama">
        {groups.map((g, i) => (
          <div key={i} className="mb-1">
            {g.label && <p className="px-2 pt-4 pb-1.5 text-xs font-medium text-muted-foreground">{g.label}</p>}
            {g.items.map((it) => (
              <NavLink
                key={it.path}
                to={'/' + it.path}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors',
                    isActive ? 'bg-accent font-medium text-accent-foreground' : 'text-foreground/80 hover:bg-accent/50 hover:text-foreground',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <it.icon className={cn('size-4 shrink-0', isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground')} />
                    <span className="truncate">{it.title}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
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
