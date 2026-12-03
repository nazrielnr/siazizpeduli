import { useState } from 'react'
import { Controller } from 'react-hook-form'
import { z } from 'zod'
import { toast } from 'sonner'
import type { ColumnDef } from '@tanstack/react-table'
import { BadgeCheck, HandCoins, HeartHandshake, Plus } from 'lucide-react'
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
import { ASNAF } from '@/domain/coa'
import { isEligible, mustahikDiterima } from '@/domain/ledger'
import { rupiah } from '@/lib/format'
import { useData, usePermissions } from '@/store/hooks'
import { useApp } from '@/store/useApp'

const num = { setValueAs: (v: unknown) => (v === '' || v == null ? undefined : Number(v)) }
const schema = z.object({
  nama: z.string().trim().min(1, 'Nama wajib diisi.'),
  asnaf: z.string().min(1),
  alamat: z.string(),
  peng: z.number().min(0).optional(),
  keb: z.number({ error: 'Kebutuhan dasar wajib diisi.' }).min(1, 'Kebutuhan dasar wajib diisi.'),
  tang: z.number().min(0).optional(),
  diter0: z.number().min(0).optional(),
})
type Values = z.infer<typeof schema>

export function MustahikPage() {
  const d = useData()
  const { canWrite } = usePermissions()
  const [open, setOpen] = useState(false)
  const [idx, setIdx] = useState(-1)
  const [del, setDel] = useState(-1)
  const ed = idx >= 0 ? d.mh[idx] : null
  const { form, error, setError } = useDialogForm<Values>(
    schema,
    open,
    { nama: ed?.nama ?? '', asnaf: ed?.asnaf ?? ASNAF[0], alamat: ed?.alamat ?? '', peng: ed?.peng, keb: ed?.keb, tang: ed?.tang, diter0: ed?.diter0 || undefined },
    idx,
  )

  const submit = form.handleSubmit((v) => {
    const next = structuredClone(d)
    const rec = { nama: v.nama, asnaf: v.asnaf, alamat: v.alamat, peng: v.peng ?? 0, keb: v.keb, tang: v.tang ?? 0, diter0: v.diter0 ?? 0 }
    let log: string
    if (idx >= 0) {
      Object.assign(next.mh[idx], rec)
      log = `Ubah mustahik ${v.nama} (${next.mh[idx].id})`
    } else {
      const id = 'MH-' + String(Math.max(0, ...d.mh.map((m) => +m.id.slice(3) || 0)) + 1).padStart(3, '0')
      next.mh.push({ id, ...rec })
      log = `Daftarkan mustahik ${v.nama} (${id})`
    }
    useApp.getState().replace(next, log)
    toast.success(idx >= 0 ? 'Mustahik diperbarui' : 'Mustahik didaftarkan')
    setOpen(false)
    setError('')
  })

  const rows = d.mh.map((m, i) => ({ ...m, i, diterima: mustahikDiterima(d, m), layak: isEligible(m) }))
  const nLayak = rows.filter((r) => r.layak).length
  const columns: ColumnDef<(typeof rows)[number]>[] = [
    { accessorKey: 'id', header: 'ID', cell: ({ row }) => <span className="whitespace-nowrap">{row.original.id}</span> },
    { accessorKey: 'nama', header: 'Nama', cell: ({ row }) => <span className="font-medium whitespace-nowrap">{row.original.nama}</span> },
    { accessorKey: 'asnaf', header: 'Asnaf', cell: ({ row }) => <Badge variant="neutral">{row.original.asnaf}</Badge> },
    { accessorKey: 'alamat', header: 'Alamat' },
    { accessorKey: 'peng', header: 'Penghasilan', meta: { align: 'right' }, cell: ({ row }) => rupiah(row.original.peng) },
    { accessorKey: 'keb', header: 'Kebutuhan dasar', meta: { align: 'right' }, cell: ({ row }) => rupiah(row.original.keb) },
    { accessorKey: 'tang', header: 'Tanggungan', meta: { align: 'right' } },
    { accessorKey: 'layak', header: 'Kelayakan', cell: ({ row }) => <Badge variant={row.original.layak ? 'success' : 'destructive'}>{row.original.layak ? 'Layak' : 'Tidak layak'}</Badge> },
    { accessorKey: 'diterima', header: 'Total diterima', meta: { align: 'right' }, cell: ({ row }) => rupiah(row.original.diterima) },
    ...(canWrite
      ? [{ id: 'aksi', header: '', cell: ({ row }) => <RowActions onEdit={() => { setIdx(row.original.i); setOpen(true) }} onDelete={() => tryDelete(row.original.i)} /> } as ColumnDef<(typeof rows)[number]>]
      : []),
  ]

  const tryDelete = (i: number) => {
    const m = d.mh[i]
    const n = d.j.filter((e) => e.mh === m.id).length
    const u = d.um.some((x) => x.mh === m.id)
    if (n || u) return toast.error(`Mustahik "${m.nama}" sudah menerima penyaluran${n ? ` (${n} transaksi)` : ''}${u ? ' dan tercatat sebagai usaha binaan' : ''}, jadi tidak bisa dihapus. Gunakan Edit untuk memperbaiki datanya.`, { duration: 8000 })
    setDel(i)
  }

  return (
    <>
      <PageHeader
        title="Data Mustahik"
        description="Layak bila penghasilan per bulan lebih kecil dari kebutuhan dasar per bulan. Total diterima adalah angka sebelumnya ditambah penyaluran yang tercatat."
        actions={canWrite && <Button onClick={() => { setIdx(-1); setOpen(true) }}><Plus /> Daftarkan mustahik</Button>}
      />
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <StatCard icon={HeartHandshake} label="Jumlah mustahik" value={String(d.mh.length)} />
        <StatCard icon={BadgeCheck} label="Mustahik layak" value={`${nLayak} dari ${d.mh.length}`} />
        <StatCard icon={HandCoins} label="Total diterima" value={rupiah(rows.reduce((s, r) => s + r.diterima, 0))} />
      </div>
      <Card>
        <DataTable columns={columns} data={rows} emptyText="Belum ada mustahik." />
      </Card>

      <FormDialog open={open} onOpenChange={setOpen} title={ed ? `Edit mustahik ${ed.id}` : 'Daftarkan mustahik'} submitLabel={ed ? 'Perbarui' : 'Simpan'} onSubmit={submit} error={error}>
        <Field label="Nama" htmlFor="mh-nama" error={form.formState.errors.nama?.message}>
          <Input id="mh-nama" {...form.register('nama')} />
        </Field>
        <Field label="Asnaf" htmlFor="mh-asnaf">
          <Controller control={form.control} name="asnaf" render={({ field }) => <Select id="mh-asnaf" value={field.value} onValueChange={field.onChange} options={ASNAF.map((a) => ({ value: a, label: a }))} />} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Alamat" htmlFor="mh-alamat">
            <Input id="mh-alamat" {...form.register('alamat')} />
          </Field>
        </div>
        <Field label="Penghasilan per bulan (Rp)" htmlFor="mh-peng">
          <Input id="mh-peng" type="number" min={0} {...form.register('peng', num)} />
        </Field>
        <Field label="Kebutuhan dasar per bulan (Rp)" htmlFor="mh-keb" error={form.formState.errors.keb?.message}>
          <Input id="mh-keb" type="number" min={1} {...form.register('keb', num)} />
        </Field>
        <Field label="Jumlah tanggungan" htmlFor="mh-tang">
          <Input id="mh-tang" type="number" min={0} {...form.register('tang', num)} />
        </Field>
        <Field label="Total diterima sebelumnya (Rp)" htmlFor="mh-diter" hint="Boleh dikosongkan.">
          <Input id="mh-diter" type="number" min={0} {...form.register('diter0', num)} />
        </Field>
      </FormDialog>

      <ConfirmDialog
        open={del >= 0}
        onOpenChange={(o) => !o && setDel(-1)}
        title="Hapus mustahik?"
        onConfirm={() => {
          const m = d.mh[del]
          const next = structuredClone(d)
          next.mh.splice(del, 1)
          useApp.getState().replace(next, `Hapus mustahik ${m.nama} (${m.id})`)
          toast.success('Mustahik dihapus')
          setDel(-1)
        }}
      >
        {d.mh[del]?.nama} akan dihapus dari daftar.
      </ConfirmDialog>
    </>
  )
}
