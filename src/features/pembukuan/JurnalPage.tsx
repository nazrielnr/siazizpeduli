import type { ColumnDef } from '@tanstack/react-table'
import { DataTable } from '@/components/shared/DataTable'
import { Money } from '@/components/shared/Money'
import { PageHeader } from '@/components/shared/PageHeader'
import { ReportSheet } from '@/components/shared/ReportSheet'
import { accountName } from '@/domain/coa'
import { tanggal } from '@/lib/format'
import { rupiah } from '@/lib/format'
import { useData } from '@/store/hooks'

interface Row { first: boolean; d: string; id: string; kode: string; ket: string; debit: number; kredit: number }

export function JurnalPage() {
  const d = useData()
  const rows: Row[] = [...d.j].sort((a, b) => (a.d < b.d ? -1 : 1)).flatMap((e) =>
    e.l.map((x, i) => ({ first: i === 0, d: e.d, id: e.id, kode: x[0], ket: e.ket, debit: x[1], kredit: x[2] })),
  )
  const td = rows.reduce((s, r) => s + r.debit, 0)
  const tk = rows.reduce((s, r) => s + r.kredit, 0)
  const columns: ColumnDef<Row>[] = [
    { id: 'd', header: 'Tanggal', cell: ({ row }) => (row.original.first ? tanggal(row.original.d) : ''), footer: 'Total' },
    { id: 'id', header: 'Ref', cell: ({ row }) => (row.original.first ? row.original.id : '') },
    {
      id: 'akun',
      header: 'Akun dan keterangan',
      cell: ({ row }) => (
        <div className={row.original.kredit ? 'pl-6' : ''}>
          {row.original.kode} {accountName(row.original.kode)}
          {row.original.first && <p className="text-xs text-muted-foreground">{row.original.ket}</p>}
        </div>
      ),
    },
    { id: 'debit', header: 'Debit', meta: { align: 'right' }, cell: ({ row }) => <Money v={row.original.debit} />, footer: rupiah(td) },
    { id: 'kredit', header: 'Kredit', meta: { align: 'right' }, cell: ({ row }) => <Money v={row.original.kredit} />, footer: rupiah(tk) },
  ]
  return (
    <>
      <PageHeader title="Jurnal Umum" description="Seluruh jurnal berpasangan debit dan kredit, berurutan menurut tanggal." />
      <ReportSheet title="Jurnal Umum"><DataTable columns={columns} data={rows} searchable={false} pageSize={0} footer /></ReportSheet>
    </>
  )
}
