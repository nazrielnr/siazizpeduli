import { useState } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { DataTable } from '@/components/shared/DataTable'
import { Field } from '@/components/shared/Field'
import { Money } from '@/components/shared/Money'
import { PageHeader } from '@/components/shared/PageHeader'
import { ReportSheet } from '@/components/shared/ReportSheet'
import { Select } from '@/components/ui/select'
import { COA, accountName, accountType, isDebitNormal } from '@/domain/coa'
import { rupiah, tanggal } from '@/lib/format'
import { useData } from '@/store/hooks'

interface Row { d: string; id: string; ket: string; debit: number; kredit: number; saldo: number }

export function BukuBesarPage() {
  const d = useData()
  const [kode, setKode] = useState('1101')
  let b = 0
  const rows: Row[] = []
  ;[...d.j].sort((x, y) => (x.d < y.d ? -1 : 1)).forEach((e) =>
    e.l.forEach((x) => {
      if (x[0] !== kode) return
      b += (isDebitNormal(accountType(kode)) ? 1 : -1) * (x[1] - x[2])
      rows.push({ d: e.d, id: e.id, ket: e.ket, debit: x[1], kredit: x[2], saldo: b })
    }),
  )
  const columns: ColumnDef<Row>[] = [
    { accessorKey: 'd', header: 'Tanggal', cell: ({ row }) => tanggal(row.original.d) },
    { accessorKey: 'id', header: 'Ref' },
    { accessorKey: 'ket', header: 'Keterangan' },
    { accessorKey: 'debit', header: 'Debit', meta: { align: 'right' }, cell: ({ row }) => <Money v={row.original.debit} /> },
    { accessorKey: 'kredit', header: 'Kredit', meta: { align: 'right' }, cell: ({ row }) => <Money v={row.original.kredit} /> },
    { accessorKey: 'saldo', header: 'Saldo', meta: { align: 'right' }, cell: ({ row }) => rupiah(row.original.saldo) },
  ]
  return (
    <>
      <PageHeader title="Buku Besar" description="Pilih akun untuk melihat mutasi dan saldo berjalannya." actions={
        <div className="w-72"><Field label="Akun" htmlFor="bb-akun"><Select id="bb-akun" value={kode} onValueChange={setKode} options={COA.map((a) => ({ value: a[0], label: `${a[0]} ${a[1]}` }))} /></Field></div>
      } />
      <ReportSheet title={`Buku Besar: ${kode} ${accountName(kode)}`}><DataTable columns={columns} data={rows} searchable={false} pageSize={0} emptyText="Belum ada mutasi pada akun ini." /></ReportSheet>
    </>
  )
}
