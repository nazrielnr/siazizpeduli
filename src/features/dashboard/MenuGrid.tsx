import { useState } from 'react'
import { LayoutGrid, Search } from 'lucide-react'
import { MenuLink } from '@/components/shared/MenuLink'
import { Input } from '@/components/ui/input'
import { navFor } from '@/config/nav'
import { usePermissions } from '@/store/hooks'

/** Menu utama: empat kelompok menu, atau hasil pencarian semua menu. */
export function MenuGrid() {
  const { isAdmin } = usePermissions()
  const [q, setQ] = useState('')
  const groups = navFor(isAdmin)
  const term = q.trim().toLowerCase()
  const hits = term ? groups.flatMap((g) => g.items.filter((i) => i.title.toLowerCase().includes(term)).map((i) => ({ ...i, group: g.label }))) : []
  return (
    <section aria-labelledby="menu-utama">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 id="menu-utama" className="flex items-center gap-2 text-base font-semibold">
          <LayoutGrid className="size-4 text-primary" /> Menu Utama
        </h2>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari menu…" aria-label="Cari menu" className="pl-9" />
        </div>
      </div>
      {term ? (
        hits.length ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {hits.map((h) => (
              <MenuLink key={h.path} to={'/' + h.path} icon={h.icon} title={h.title} hint={h.group} />
            ))}
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-muted-foreground">Menu tidak ditemukan.</p>
        )
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {groups.map((g) => (
            <MenuLink key={g.id} big to={`/menu/${g.id}`} icon={g.icon} title={g.label} desc={g.desc} />
          ))}
        </div>
      )}
    </section>
  )
}
