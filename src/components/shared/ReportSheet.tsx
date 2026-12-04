import type { ReactNode } from 'react'
import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useData } from '@/store/hooks'

/** Kertas laporan: kop lembaga, judul, periode, dan tombol cetak. */
export function ReportSheet({ title, children }: { title: string; children: ReactNode }) {
  const { cfg } = useData()
  return (
    <Card className="print-sheet overflow-hidden">
      <div className="flex items-start justify-between gap-4 border-b px-5 py-4">
        <div>
          <p className="text-xs text-muted-foreground">{cfg.nama}</p>
          <h2 className="text-base font-semibold">{title}</h2>
          <p className="text-xs text-muted-foreground">Periode {cfg.per}</p>
        </div>
        <Button variant="outline" size="sm" className="no-print" onClick={() => window.print()}>
          <Printer /> Cetak
        </Button>
      </div>
      {children}
    </Card>
  )
}
