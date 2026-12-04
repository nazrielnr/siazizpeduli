import { Link } from 'react-router-dom'
import { AlertCircle, Check, ChevronDown, LoaderCircle, LogOut, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { Brand } from './Brand'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'
import { initials } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useApp } from '@/store/useApp'

function SaveStatus() {
  const save = useApp((s) => s.save)
  const msg = useApp((s) => s.saveMsg)
  const canSave = useApp((s) => s.user?.role !== 'Pimpinan')
  if (!canSave) return <span className="hidden text-xs text-muted-foreground sm:inline">Mode lihat saja</span>
  if (save === 'idle') return null
  const Icon = save === 'saving' ? LoaderCircle : save === 'saved' ? Check : AlertCircle
  return (
    <span className={cn('flex items-center gap-1.5 text-xs', save === 'error' ? 'text-destructive' : 'text-muted-foreground')} role="status">
      <Icon className={cn('size-3.5', save === 'saving' && 'animate-spin')} />
      <span className="hidden sm:inline">{msg}</span>
    </span>
  )
}

export function Header() {
  const user = useApp((s) => s.user)!
  const nama = useApp((s) => s.data?.cfg.nama)
  return (
    <header className="no-print sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center gap-3 px-4 lg:px-8">
        <Link to="/dashboard" className="min-w-0 flex-1 rounded-md" aria-label="Ke dashboard">
          <Brand subtitle={nama} />
        </Link>
        <SaveStatus />
        <DropdownMenu>
          <DropdownMenuTrigger className="flex cursor-pointer items-center gap-2 rounded-full border bg-card py-1 pr-2 pl-1 text-sm outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">
            <span className="grid size-7 place-items-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">{initials(user.nama)}</span>
            <span className="hidden max-w-32 truncate font-medium sm:inline">{user.nama}</span>
            <ChevronDown className="size-4 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>
              <p className="truncate font-medium">{user.nama}</p>
              <Badge variant="neutral" className="mt-1 px-2 py-0">{user.role}</Badge>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={async () => ((await useApp.getState().reload()) ? toast.success('Data dimuat ulang') : toast.error('Tunggu sampai perubahan tersimpan'))}>
              <RefreshCw /> Muat ulang data
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => useApp.getState().logout()}>
              <LogOut /> Keluar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
