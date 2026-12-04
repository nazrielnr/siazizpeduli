import { Link } from 'react-router-dom'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import type { NavGroup } from '@/config/nav'
import { Button } from '@/components/ui/button'

/** Jejak halaman (Dashboard > Grup > Halaman) dan tombol kembali. */
export function Crumbs({ group, page }: { group: NavGroup; page?: string }) {
  const back = page ? `/menu/${group.id}` : '/dashboard'
  return (
    <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-2">
      <nav aria-label="Jejak halaman" className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
        <Link to="/dashboard" className="hover:text-foreground">Dashboard</Link>
        <ChevronRight className="size-3.5 shrink-0" />
        {page ? (
          <>
            <Link to={`/menu/${group.id}`} className="hover:text-foreground">{group.label}</Link>
            <ChevronRight className="size-3.5 shrink-0" />
            <span className="truncate font-medium text-foreground">{page}</span>
          </>
        ) : (
          <span className="font-medium text-foreground">{group.label}</span>
        )}
      </nav>
      <Button asChild variant="outline" size="sm">
        <Link to={back}>
          <ArrowLeft /> {page ? `Kembali ke ${group.label}` : 'Kembali ke Dashboard'}
        </Link>
      </Button>
    </div>
  )
}
