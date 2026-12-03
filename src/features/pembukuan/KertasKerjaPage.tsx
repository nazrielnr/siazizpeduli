import type { ColumnDef } from '@tanstack/react-table'
import { DataTable } from '@/components/shared/DataTable'
import { Money } from '@/components/shared/Money'
import { PageHeader } from '@/components/shared/PageHeader'
import { ReportSheet } from '@/components/shared/ReportSheet'
import { COA } from '@/domain/coa'
import { net } from '@/domain/ledger'
import { rupiah } from '@/lib/format'
import { useData } from '@/store/hooks'

type Row = { akun: string; v: number[] }

export function KertasKerjaPage() {
  const d = useData()
  const t = [0, 0, 0, 0, 0, 0]
  const rows: Row[] = COA.map((a) => {
    const n = net(d, a[0])
    const x = n > 0 ? n : 0, y = n < 0 ? -n : 0
    const pl = a[2] === 'R' || a[2] === 'E'
    const v = [x, y, pl ? x : 0, pl ? y : 0, pl ? 0 : x, pl ? 0 : y]
    v.forEach((q, i) => (t[i] += q))
    return { akun: `${a[0]} ${a[1]}`, v }
  })
  const s = t[3] - t[2]
  rows.push({ akun: 'Surplus (defisit) periode', v: [0, 0, s > 0 ? s : 0, s < 0 ? -s : 0, s < 0 ? -s : 0, s > 0 ? s : 0] })
  const tot = [t[0], t[1], t[2] + (s > 0 ? s : 0), t[3] + (s < 0 ? -s : 0), t[4] + (s < 0 ? -s : 0), t[5] + (s > 0 ? s : 0)]
  const heads = ['NS Debit', 'NS Kredit', 'Aktivitas D', 'Aktivitas K', 'Posisi D', 'Posisi K']
  const columns: ColumnDef<Row>[] = [
    { accessorKey: 'akun', header: 'Akun', footer: 'Total' },
    ...heads.map((h, i): ColumnDef<Row> => ({ id: h, header: h, meta: { align: 'right' }, cell: ({ row }) => <Money v={row.original.v[i]} />, footer: rupiah(tot[i]) })),
  ]
  return (
    <>
      <PageHeader title="Kertas Kerja" description="Neraca saldo yang dipisah ke laporan aktivitas dan posisi keuangan." />
      <ReportSheet title="Kertas Kerja"><DataTable columns={columns} data={rows} searchable={false} pageSize={0} footer /></ReportSheet>
    </>
  )
}
