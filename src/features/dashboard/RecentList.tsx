import { Link } from 'react-router-dom'
import { isOpening } from '@/domain/ledger'
import { rupiah, tanggal } from '@/lib/format'
import { useData } from '@/store/hooks'

export function RecentList() {
  const d = useData()
  const recent = d.j.filter((e) => !isOpening(e)).slice(-5).reverse()
  if (!recent.length) return <p className="text-sm text-muted-foreground">Belum ada transaksi.</p>
  return (
    <>
      <ul className="divide-y">
        {recent.map((e) => (
          <li key={e.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
            <div className="min-w-0">
              <p className="truncate">{e.ket}</p>
              <p className="text-xs text-muted-foreground">{tanggal(e.d)} · {e.id}</p>
            </div>
            <span className="tabular shrink-0 font-medium">{rupiah(e.l.reduce((s, x) => s + x[1], 0))}</span>
          </li>
        ))}
      </ul>
      <Link to="/jurnal" className="mt-3 inline-block text-sm font-medium text-primary hover:underline">Lihat semua</Link>
    </>
  )
}
