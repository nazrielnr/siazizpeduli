import { useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { Crumbs } from '@/components/layout/Crumbs'
import { MenuLink } from '@/components/shared/MenuLink'
import { Input } from '@/components/ui/input'
import { findGroup, navFor } from '@/config/nav'
import { usePermissions } from '@/store/hooks'

/** Halaman kelompok menu, misalnya Operasional atau Pembukuan. */
export function CategoryPage() {
  const { group: id = '' } = useParams()
  const { isAdmin } = usePermissions()
  const [q, setQ] = useState('')
  const group = navFor(isAdmin).find((g) => g.id === id)
  if (!group || !findGroup(id)) return <Navigate to="/dashboard" replace />
  const items = group.items.filter((i) => i.title.toLowerCase().includes(q.trim().toLowerCase()))
  const Icon = group.icon
  return (
    <>
      <Crumbs group={group} />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-accent/40 p-5">
        <div className="flex items-center gap-4">
          <span className="grid size-12 place-items-center rounded-xl bg-card text-primary shadow-xs">
            <Icon className="size-6" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{group.label}</h1>
            <p className="text-sm text-muted-foreground">{group.desc}</p>
          </div>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari menu…" aria-label="Cari menu" className="bg-card pl-9" />
        </div>
      </div>
      {items.length ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((it) => (
            <MenuLink key={it.path} to={'/' + it.path} icon={it.icon} title={it.title} />
          ))}
        </div>
      ) : (
        <p className="py-10 text-center text-sm text-muted-foreground">Menu tidak ditemukan.</p>
      )}
    </>
  )
}
