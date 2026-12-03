import { rupiah } from '@/lib/format'
import { cn } from '@/lib/utils'

export type ReportRow = { label: string; value?: number; strong?: boolean; section?: boolean }

/** Tabel laporan dua kolom: uraian dan jumlah. */
export function ReportTable({ rows, note }: { rows: ReportRow[]; note?: { ok: boolean; text: string } }) {
  return (
    <div>
      <table className="w-full text-sm">
        <tbody>
          {rows.map((r, i) =>
            r.section ? (
              <tr key={i} className="bg-muted/60">
                <td colSpan={2} className="px-5 py-2 text-xs font-semibold tracking-wide text-muted-foreground">{r.label}</td>
              </tr>
            ) : (
              <tr key={i} className={cn('border-b last:border-0', r.strong && 'bg-accent/40 font-semibold')}>
                <td className="px-5 py-2.5">{r.label}</td>
                <td className="tabular px-5 py-2.5 text-right whitespace-nowrap">{r.value === undefined ? '' : rupiah(r.value)}</td>
              </tr>
            ),
          )}
        </tbody>
      </table>
      {note && (
        <p className={cn('border-t px-5 py-3 text-sm font-medium', note.ok ? 'text-success' : 'text-destructive')}>{note.text}</p>
      )}
    </div>
  )
}
