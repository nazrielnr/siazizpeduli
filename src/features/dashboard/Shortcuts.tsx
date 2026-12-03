import { Link } from 'react-router-dom'
import { Archive, BookText, FileText, HandCoins, HeartHandshake, Send, Store, Users } from 'lucide-react'

const ITEMS = [
  { to: '/penerimaan', label: 'Penerimaan', icon: HandCoins },
  { to: '/pengeluaran', label: 'Penyaluran', icon: Send },
  { to: '/muzaki', label: 'Muzaki', icon: Users },
  { to: '/mustahik', label: 'Mustahik', icon: HeartHandshake },
  { to: '/umkm', label: 'UMKM', icon: Store },
  { to: '/arsip', label: 'Arsip', icon: Archive },
  { to: '/jurnal', label: 'Jurnal', icon: BookText },
  { to: '/posisi', label: 'Laporan', icon: FileText },
]

export function Shortcuts() {
  return (
    <nav aria-label="Menu cepat" className="grid grid-cols-4 gap-2 sm:grid-cols-8">
      {ITEMS.map(({ to, label, icon: Icon }) => (
        <Link key={to} to={to} className="group flex flex-col items-center gap-2 rounded-xl border bg-card p-3 text-center text-xs font-medium transition-colors hover:bg-accent">
          <span className="grid size-10 place-items-center rounded-full bg-accent text-accent-foreground group-hover:bg-card">
            <Icon className="size-5" />
          </span>
          {label}
        </Link>
      ))}
    </nav>
  )
}
