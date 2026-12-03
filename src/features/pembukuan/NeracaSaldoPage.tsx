import type { ColumnDef } from '@tanstack/react-table'
import { CircleAlert, CircleCheck } from 'lucide-react'
import { DataTable } from '@/components/shared/DataTable'
import { Money } from '@/components/shared/Money'
import { PageHeader } from '@/components/shared/PageHeader'
import { ReportSheet } from '@/components/shared/ReportSheet'
import { COA } from '@/domain/coa'
import { net } from '@/domain/ledger'
import { rupiah } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useData } from '@/store/hooks'

interface Row { kode: string; akun: string; debit: number; kredit: number }

export function NeracaSaldoPage() {
  const d = useData()
  const rows: Row[] = COA.map((a) => {
    const n = net(d, a[0])
    return { kode: a[0], akun: a[1], debit: n > 0 ? n : 0, kredit: n < 0 ? -n : 0 }
  })
  const td = rows.reduce((s, r) => s + r.debit, 0)
  const tk = rows.reduce((s, r) => s + r.kredit, 0)
  const ok = td === tk
  const columns: ColumnDef<Row>[] = [
    { accessorKey: 'kode', header: 'Kode', footer: '' },
    { accessorKey: 'akun', header: 'Akun', footer: 'Total' },
    { accessorKey: 'debit', header: 'Debit', meta: { align: 'right' }, cell: ({ row }) => <Money v={row.original.debit} />, footer: rupiah(td) },
    { accessorKey: 'kredit', header: 'Kredit', meta: { align: 'right' }, cell: ({ row }) => <Money v={row.original.kredit} />, footer: rupiah(tk) },
  ]
  return (
    <>
      <PageHeader title="Neraca Saldo" description="Saldo akhir tiap akun. Total debit harus sama dengan total kredit." />
      <ReportSheet title="Neraca Saldo">
        <DataTable columns={columns} data={rows} searchable={false} pageSize={0} footer />
        <p className={cn('flex items-center gap-2 border-t px-5 py-3 text-sm font-medium', ok ? 'text-success' : 'text-destructive')}>
          {ok ? <CircleCheck className="size-4" /> : <CircleAlert className="size-4" />}
          {ok ? 'Seimbang: total debit sama dengan total kredit' : 'Tidak seimbang'}
        </p>
      </ReportSheet>
    </>
  )
}
