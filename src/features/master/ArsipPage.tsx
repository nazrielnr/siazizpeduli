import { useState } from 'react'
import { z } from 'zod'
import { toast } from 'sonner'
import type { ColumnDef } from '@tanstack/react-table'
import { Plus } from 'lucide-react'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { DataTable } from '@/components/shared/DataTable'
import { Field } from '@/components/shared/Field'
import { FormDialog } from '@/components/shared/FormDialog'
import { PageHeader } from '@/components/shared/PageHeader'
import { RowActions } from '@/components/shared/RowActions'
import { useDialogForm } from '@/components/shared/useFormState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { tanggal } from '@/lib/format'
import { useData, usePermissions } from '@/store/hooks'
import { useApp } from '@/store/useApp'

const schema = z.object({ no: z.string().trim().min(1, 'Nomor dokumen wajib diisi.'), judul: z.string(), kategori: z.string(), tgl: z.string() })

export function ArsipPage() {
  const d = useData()
  const { canWrite } = usePermissions()
  const [open, setOpen] = useState(false)
  const [idx, setIdx] = useState(-1)
  const [del, setDel] = useState(-1)
  const ed = idx >= 0 ? d.ar[idx] : null
  const { form, error } = useDialogForm(schema, open, { no: ed?.[0] ?? '', judul: ed?.[1] ?? '', kategori: ed?.[2] ?? '', tgl: ed?.[3] ?? '' }, idx)

  const submit = form.handleSubmit((v) => {
    const next = structuredClone(d)
    const rec: [string, string, string, string] = [v.no, v.judul, v.kategori, v.tgl]
    if (idx >= 0) next.ar[idx] = rec
    else next.ar.push(rec)
    useApp.getState().replace(next, `${idx >= 0 ? 'Ubah' : 'Tambah'} arsip ${v.no}`)
    toast.success(idx >= 0 ? 'Arsip diperbarui' : 'Arsip ditambahkan')
    setOpen(false)
  })

  const rows = d.ar.map((a, i) => ({ i, no: a[0], judul: a[1], kategori: a[2], tgl: a[3] }))
  const columns: ColumnDef<(typeof rows)[number]>[] = [
    { accessorKey: 'no', header: 'No dokumen', cell: ({ row }) => <span className="font-medium">{row.original.no}</span> },
    { accessorKey: 'judul', header: 'Judul' },
    { accessorKey: 'kategori', header: 'Kategori', cell: ({ row }) => (row.original.kategori ? <Badge variant="neutral">{row.original.kategori}</Badge> : '-') },
    { accessorKey: 'tgl', header: 'Tanggal', cell: ({ row }) => (row.original.tgl ? tanggal(row.original.tgl) : '-') },
    ...(canWrite ? [{ id: 'aksi', header: '', cell: ({ row }) => <RowActions onEdit={() => { setIdx(row.original.i); setOpen(true) }} onDelete={() => setDel(row.original.i)} /> } as ColumnDef<(typeof rows)[number]>] : []),
  ]

  return (
    <>
      <PageHeader title="Arsip Dokumen" description="Daftar bukti setor, kuitansi, dan berita acara." actions={canWrite && <Button onClick={() => { setIdx(-1); setOpen(true) }}><Plus /> Tambah arsip</Button>} />
      <Card><DataTable columns={columns} data={rows} emptyText="Belum ada arsip." /></Card>

      <FormDialog open={open} onOpenChange={setOpen} title={ed ? 'Edit arsip' : 'Tambah arsip'} submitLabel={ed ? 'Perbarui' : 'Simpan'} onSubmit={submit} error={error}>
        <Field label="No dokumen" htmlFor="ar-no" error={form.formState.errors.no?.message}><Input id="ar-no" {...form.register('no')} /></Field>
        <Field label="Kategori" htmlFor="ar-kat"><Input id="ar-kat" placeholder="Penerimaan, Penyaluran, dst." {...form.register('kategori')} /></Field>
        <div className="sm:col-span-2"><Field label="Judul" htmlFor="ar-judul"><Input id="ar-judul" {...form.register('judul')} /></Field></div>
        <Field label="Tanggal" htmlFor="ar-tgl"><Input id="ar-tgl" type="date" {...form.register('tgl')} /></Field>
      </FormDialog>
      <ConfirmDialog open={del >= 0} onOpenChange={(o) => !o && setDel(-1)} title="Hapus arsip?" onConfirm={() => {
        const a = d.ar[del]
        const next = structuredClone(d)
        next.ar.splice(del, 1)
        useApp.getState().replace(next, 'Hapus arsip ' + a[0])
        toast.success('Arsip dihapus')
        setDel(-1)
      }}>
        {d.ar[del]?.[1] || d.ar[del]?.[0]} akan dihapus dari daftar.
      </ConfirmDialog>
    </>
  )
}
