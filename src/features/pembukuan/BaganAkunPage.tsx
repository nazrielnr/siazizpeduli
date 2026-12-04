import type { ColumnDef } from '@tanstack/react-table'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { DataTable } from '@/components/shared/DataTable'
import { PageHeader } from '@/components/shared/PageHeader'
import { COA, TYPE_LABEL, isDebitNormal } from '@/domain/coa'

const rows = COA.map((a) => ({ kode: a[0], nama: a[1], kelompok: TYPE_LABEL[a[2]], normal: isDebitNormal(a[2]) ? 'Debit' : 'Kredit' }))
const columns: ColumnDef<(typeof rows)[number]>[] = [
  { accessorKey: 'kode', header: 'Kode' },
  { accessorKey: 'nama', header: 'Nama akun', cell: ({ row }) => <span className="font-medium">{row.original.nama}</span> },
  { accessorKey: 'kelompok', header: 'Kelompok', cell: ({ row }) => <Badge variant="neutral">{row.original.kelompok}</Badge> },
  { accessorKey: 'normal', header: 'Saldo normal' },
]

export function BaganAkunPage() {
  return (
    <>
      <PageHeader title="Daftar Akun" description="Daftar akun yang dipakai dalam jurnal." />
      <Card><DataTable columns={columns} data={rows} pageSize={0} /></Card>
    </>
  )
}
