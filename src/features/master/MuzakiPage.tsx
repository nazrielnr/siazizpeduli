import { useState } from 'react'
import { Controller } from 'react-hook-form'
import { z } from 'zod'
import { toast } from 'sonner'
import type { ColumnDef } from '@tanstack/react-table'
import { Plus, Repeat, Users, HandCoins } from 'lucide-react'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { DataTable } from '@/components/shared/DataTable'
import { Field } from '@/components/shared/Field'
import { FormDialog } from '@/components/shared/FormDialog'
import { PageHeader } from '@/components/shared/PageHeader'
import { RowActions } from '@/components/shared/RowActions'
import { StatCard } from '@/components/shared/StatCard'
import { useDialogForm } from '@/components/shared/useFormState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { muzakiSetoran } from '@/domain/ledger'
import type { Muzaki } from '@/domain/types'
import { rupiah } from '@/lib/format'
import { useData, usePermissions } from '@/store/hooks'
import { useApp } from '@/store/useApp'

const schema = z.object({
  nama: z.string().trim().min(1, 'Nama wajib diisi.'),
  jenis: z.enum(['Individu', 'Lembaga']),
  kontak: z.string(),
  don0: z.number().min(0).optional(),
})
type Values = z.infer<typeof schema>

export function MuzakiPage() {
  const d = useData()
  const { canWrite } = usePermissions()
  const [open, setOpen] = useState(false)
  const [idx, setIdx] = useState(-1)
  const [del, setDel] = useState(-1)
  const ed = idx >= 0 ? d.mz[idx] : null
  const { form, error, setError } = useDialogForm<Values>(
    schema,
    open,
    { nama: ed?.nama ?? '', jenis: ed?.jenis ?? 'Individu', kontak: ed?.kontak ?? '', don0: ed?.don0 || undefined },
    idx,
  )

  const submit = form.handleSubmit((v) => {
    if (d.mz.some((m, i) => i !== idx && m.nama.toLowerCase() === v.nama.toLowerCase())) return setError('Nama muzaki sudah ada di daftar.')
    const next = structuredClone(d)
    const rec: Muzaki = { nama: v.nama, jenis: v.jenis, kontak: v.kontak, don0: Math.max(0, v.don0 || 0) }
    let log: string
    if (idx >= 0) {
      const lama = next.mz[idx].nama
      Object.assign(next.mz[idx], rec)
      log = 'Ubah muzaki ' + lama + (lama !== v.nama ? ' menjadi ' + v.nama : '')
    } else {
      next.mz.push(rec)
      log = 'Tambah muzaki ' + v.nama
    }
    useApp.getState().replace(next, log)
    toast.success(idx >= 0 ? 'Muzaki diperbarui' : 'Muzaki ditambahkan')
    setOpen(false)
  })

  const rows = d.mz.map((m, i) => ({ ...m, i, setoran: muzakiSetoran(d, m.nama) }))
  const totalSetoran = rows.reduce((s, r) => s + r.setoran, 0)
  const totalDonasi = d.mz.reduce((s, m) => s + (m.don0 ?? 0), 0)

  const columns: ColumnDef<(typeof rows)[number]>[] = [
    { accessorKey: 'nama', header: 'Nama', cell: ({ row }) => <span className="font-medium">{row.original.nama}</span> },
    { accessorKey: 'jenis', header: 'Jenis', cell: ({ row }) => <Badge variant="neutral">{row.original.jenis}</Badge> },
    { accessorKey: 'kontak', header: 'Kontak' },
    { accessorKey: 'setoran', header: 'Setoran', meta: { align: 'right' }, cell: ({ row }) => `${row.original.setoran} kali` },
    { accessorKey: 'don0', header: 'Total donasi', meta: { align: 'right' }, cell: ({ row }) => rupiah(row.original.don0 ?? 0) },
    ...(canWrite
      ? [{ id: 'aksi', header: '', cell: ({ row }) => <RowActions onEdit={() => { setIdx(row.original.i); setOpen(true) }} onDelete={() => setDel(row.original.i)} /> } as ColumnDef<(typeof rows)[number]>]
      : []),
  ]

  return (
    <>
      <PageHeader
        title="Data Muzaki"
        description="Jumlah setoran dihitung otomatis dari kolom nama penyetor di menu Penerimaan, tanpa membedakan huruf besar dan kecil."
        actions={canWrite && <Button onClick={() => { setIdx(-1); setOpen(true) }}><Plus /> Tambah muzaki</Button>}
      />
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <StatCard icon={Users} label="Jumlah muzaki" value={String(d.mz.length)} />
        <StatCard icon={Repeat} label="Total setoran" value={`${totalSetoran} kali`} />
        <StatCard icon={HandCoins} label="Total donasi" value={rupiah(totalDonasi)} />
      </div>
      <Card>
        <DataTable columns={columns} data={rows} emptyText="Belum ada muzaki." />
      </Card>

      <FormDialog open={open} onOpenChange={setOpen} title={ed ? 'Edit muzaki' : 'Tambah muzaki'} submitLabel={ed ? 'Perbarui' : 'Simpan'} onSubmit={submit} error={error}>
        <Field label="Nama" htmlFor="mz-nama" error={form.formState.errors.nama?.message}>
          <Input id="mz-nama" {...form.register('nama')} />
        </Field>
        <Field label="Jenis" htmlFor="mz-jenis">
          <Controller control={form.control} name="jenis" render={({ field }) => <Select id="mz-jenis" value={field.value} onValueChange={field.onChange} options={[{ value: 'Individu', label: 'Individu' }, { value: 'Lembaga', label: 'Lembaga' }]} />} />
        </Field>
        <Field label="Kontak" htmlFor="mz-kontak">
          <Input id="mz-kontak" {...form.register('kontak')} />
        </Field>
        <Field label="Total donasi (Rp)" htmlFor="mz-don" hint="Diisi sendiri.">
          <Input id="mz-don" type="number" min={0} {...form.register('don0', { setValueAs: (v) => (v === '' || v == null ? undefined : Number(v)) })} />
        </Field>
      </FormDialog>

      <ConfirmDialog
        open={del >= 0}
        onOpenChange={(o) => !o && setDel(-1)}
        title="Hapus muzaki?"
        onConfirm={() => {
          const m = d.mz[del]
          const next = structuredClone(d)
          next.mz.splice(del, 1)
          useApp.getState().replace(next, 'Hapus muzaki ' + m.nama)
          toast.success('Muzaki dihapus')
          setDel(-1)
        }}
      >
        {d.mz[del]?.nama} akan dihapus dari daftar. Transaksi penerimaannya tidak ikut terhapus.
      </ConfirmDialog>
    </>
  )
}
