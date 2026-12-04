import { useMemo, useState } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import { TransactionDialog } from './TransactionDialog'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { DataTable } from '@/components/shared/DataTable'
import { PageHeader } from '@/components/shared/PageHeader'
import { RowActions } from '@/components/shared/RowActions'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { accountName, accountType } from '@/domain/coa'
import { isOpening, mustahikName } from '@/domain/ledger'
import { canEditJournal, deleteImpact, deleteTransaction, type TrxKind } from '@/domain/transactions'
import { rupiah, tanggal } from '@/lib/format'
import { usePermissions, useData } from '@/store/hooks'
import { useApp } from '@/store/useApp'

interface Row {
  tgl: string
  id: string
  pihak: string
  info: string
  akun: string
  jumlah: number
  editable: boolean
}

export function TransactionPage({ kind }: { kind: TrxKind }) {
  const d = useData()
  const { canWrite } = usePermissions()
  const masuk = kind === 'in'
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [delId, setDelId] = useState<string | null>(null)

  const rows = useMemo<Row[]>(() => {
    const r: Row[] = []
    ;[...d.j].filter((e) => !isOpening(e)).sort((a, b) => (a.d < b.d ? -1 : 1)).forEach((e) =>
      e.l.forEach((x) => {
        if (masuk && accountType(x[0]) === 'R')
          r.push({ tgl: e.d, id: e.id, pihak: e.mz || '-', info: e.bukti || '-', akun: accountName(x[0]), jumlah: x[2], editable: x[0] === '4101' || x[0] === '4102' })
        if (!masuk && (accountType(x[0]) === 'E' || (x[0] === '1201' && x[1])))
          r.push({ tgl: e.d, id: e.id, pihak: e.mh ? mustahikName(d, e.mh) : '-', info: e.ket, akun: accountName(x[0]), jumlah: x[1], editable: canEditJournal(e, 'out') })
      }),
    )
    return r
  }, [d, masuk])

  const total = rows.reduce((s, x) => s + x.jumlah, 0)
  const columns: ColumnDef<Row>[] = [
    { accessorKey: 'tgl', header: 'Tanggal', cell: ({ row }) => tanggal(row.original.tgl), footer: 'Total' },
    { accessorKey: 'id', header: 'Ref' },
    { accessorKey: 'pihak', header: masuk ? 'Nama penyetor' : 'Mustahik' },
    { accessorKey: 'info', header: masuk ? 'Bukti setor' : 'Keterangan' },
    { accessorKey: 'akun', header: 'Akun' },
    { accessorKey: 'jumlah', header: 'Jumlah', meta: { align: 'right' }, cell: ({ row }) => rupiah(row.original.jumlah), footer: rupiah(total) },
    ...(canWrite
      ? [{
          id: 'aksi',
          header: '',
          enableSorting: false,
          cell: ({ row }) => (
            <RowActions onEdit={row.original.editable ? () => { setEditId(row.original.id); setOpen(true) } : undefined} onDelete={() => setDelId(row.original.id)} />
          ),
        } as ColumnDef<Row>]
      : []),
  ]

  const impact = delId ? deleteImpact(d, delId) : null
  const confirmDelete = () => {
    if (!delId) return
    const err = useApp.getState().apply(deleteTransaction(d, delId))
    err ? toast.error(err, { duration: 8000 }) : toast.success('Transaksi dihapus')
    setDelId(null)
  }

  return (
    <>
      <PageHeader
        title={masuk ? 'Penerimaan' : 'Penyaluran dan Beban Amil'}
        description={masuk ? 'Zakat dan infak/sedekah yang diterima, lengkap dengan pemisahan bagian amil.' : 'Penyaluran kepada mustahik, beban operasional, dan pembelian peralatan.'}
        actions={canWrite && (
          <Button onClick={() => { setEditId(null); setOpen(true) }}>
            <Plus /> {masuk ? 'Catat penerimaan' : 'Catat penyaluran'}
          </Button>
        )}
      />
      <Card>
        <DataTable columns={columns} data={rows} footer emptyText="Belum ada transaksi." />
      </Card>
      {canWrite && <TransactionDialog kind={kind} open={open} onOpenChange={setOpen} editId={editId} />}
      <ConfirmDialog open={!!delId} onOpenChange={(o) => !o && setDelId(null)} title={`Hapus transaksi ${delId}?`} onConfirm={confirmDelete}>
        {impact?.entry.ket}
        {impact?.usaha && ` Usaha binaan ${mustahikName(d, impact.entry.mh)}${impact.usaha.pd.length ? ` beserta ${impact.usaha.pd.length} catatan pendampingannya` : ''} juga ikut terhapus.`}
      </ConfirmDialog>
    </>
  )
}
