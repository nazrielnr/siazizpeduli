import type { ColumnDef } from '@tanstack/react-table'
import { Card } from '@/components/ui/card'
import { DataTable } from '@/components/shared/DataTable'
import { PageHeader } from '@/components/shared/PageHeader'
import type { LogEntry } from '@/domain/types'
import { useData } from '@/store/hooks'

const columns: ColumnDef<LogEntry>[] = [
  { accessorKey: 't', header: 'Waktu', cell: ({ row }) => <span className="whitespace-nowrap">{row.original.t}</span> },
  { accessorKey: 'u', header: 'Pengguna' },
  { accessorKey: 'a', header: 'Aktivitas' },
]

export function AuditPage() {
  const d = useData()
  return (
    <>
      <PageHeader title="Log Aktivitas Jurnal" description="Catatan aktivitas pengguna, 300 aktivitas terakhir." />
      <Card><DataTable columns={columns} data={d.log} pageSize={15} emptyText="Belum ada aktivitas." /></Card>
    </>
  )
}
