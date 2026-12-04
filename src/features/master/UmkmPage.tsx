import { useState } from 'react'
import { Controller } from 'react-hook-form'
import { z } from 'zod'
import { toast } from 'sonner'
import type { ColumnDef } from '@tanstack/react-table'
import { ClipboardPen, Store } from 'lucide-react'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { DataTable } from '@/components/shared/DataTable'
import { EmptyState } from '@/components/shared/EmptyState'
import { Field } from '@/components/shared/Field'
import { FormDialog } from '@/components/shared/FormDialog'
import { PageHeader } from '@/components/shared/PageHeader'
import { RowActions } from '@/components/shared/RowActions'
import { useDialogForm } from '@/components/shared/useFormState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { mustahikName, usahaOmzet, usahaStatus } from '@/domain/ledger'
import type { StatusUsaha } from '@/domain/types'
import { rupiah, tanggal, todayISO } from '@/lib/format'
import { useData, usePermissions } from '@/store/hooks'
import { useApp } from '@/store/useApp'

const STATUS: StatusUsaha[] = ['Dalam pendampingan', 'Perlu perhatian', 'Mandiri']
export const StatusBadge = ({ s }: { s: string }) => (
  <Badge variant={s === 'Mandiri' ? 'success' : s === 'Perlu perhatian' ? 'warning' : s === 'Baru disalurkan' ? 'neutral' : 'default'}>{s}</Badge>
)
const num = { setValueAs: (v: unknown) => (v === '' || v == null ? undefined : Number(v)) }

const usahaSchema = z.object({ usaha: z.string().trim().min(1, 'Nama usaha wajib diisi.'), jenis: z.string(), omz0: z.number().min(0).optional() })
const pdSchema = z.object({
  u: z.string().min(1, 'Pilih usaha binaan.'),
  d: z.string().min(1, 'Tanggal wajib diisi.'),
  omz: z.number({ error: 'Isi omzet bulan ini.' }).min(0),
  st: z.enum(['Dalam pendampingan', 'Perlu perhatian', 'Mandiri']),
  cat: z.string(),
})

export function UmkmPage() {
  const d = useData()
  const { canWrite } = usePermissions()
  const [uOpen, setUOpen] = useState(false)
  const [uIdx, setUIdx] = useState(0)
  const [pOpen, setPOpen] = useState(false)
  const [pEdit, setPEdit] = useState<{ u: number; p: number } | null>(null)
  const [delU, setDelU] = useState(-1)
  const [delP, setDelP] = useState<{ u: number; p: number } | null>(null)

  const uEd = d.um[uIdx]
  const uForm = useDialogForm(usahaSchema, uOpen, { usaha: uEd?.usaha ?? '', jenis: uEd?.jenis ?? '', omz0: uEd?.omz0 }, uIdx)
  const pRec = pEdit ? d.um[pEdit.u]?.pd[pEdit.p] : undefined
  const pForm = useDialogForm(
    pdSchema,
    pOpen,
    { u: pEdit ? String(pEdit.u) : '', d: pRec?.d ?? todayISO(), omz: pRec?.omz as number, st: pRec?.st ?? 'Dalam pendampingan', cat: pRec?.cat ?? '' },
    pEdit ? `${pEdit.u}-${pEdit.p}` : 'new',
  )
  const usahaOpts = d.um.map((u, i) => ({ value: String(i), label: `${mustahikName(d, u.mh)} - ${u.usaha}` }))

  const saveUsaha = uForm.form.handleSubmit((v) => {
    const next = structuredClone(d)
    const u = next.um[uIdx]
    u.usaha = v.usaha
    u.jenis = v.jenis || '-'
    u.omz0 = v.omz0 ?? 0
    useApp.getState().replace(next, 'Edit data usaha ' + mustahikName(d, u.mh))
    toast.success('Data usaha diperbarui')
    setUOpen(false)
  })
  const savePd = pForm.form.handleSubmit((v) => {
    const next = structuredClone(d)
    const u = next.um[+v.u]
    const rec = { d: v.d, omz: v.omz, st: v.st, cat: v.cat }
    if (pEdit) next.um[pEdit.u].pd.splice(pEdit.p, 1)
    u.pd.push(rec)
    u.pd.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0))
    useApp.getState().replace(next, `${pEdit ? 'Ubah' : 'Catat'} pendampingan ${mustahikName(d, u.mh)} (${v.st})`)
    toast.success(pEdit ? 'Pendampingan diperbarui' : 'Pendampingan dicatat')
    setPOpen(false)
  })

  const tryDeleteUsaha = (i: number) => {
    const u = d.um[i]
    if (d.j.some((e) => e.mh === u.mh && e.l.some((x) => x[0] === '5103')))
      return toast.error('Usaha ini terbentuk dari penyaluran modal usaha. Hapus dulu transaksi penyaluran modalnya di menu Penyaluran dan Beban Amil, maka usahanya ikut terhapus.', { duration: 8000 })
    setDelU(i)
  }

  const rows = d.um.map((u, i) => ({ ...u, i, nama: mustahikName(d, u.mh), omzL: usahaOmzet(u), st: usahaStatus(u), n: u.pd.length }))
  const usahaCols: ColumnDef<(typeof rows)[number]>[] = [
    { accessorKey: 'nama', header: 'Mustahik', cell: ({ row }) => <span className="font-medium">{row.original.nama}</span> },
    { accessorKey: 'usaha', header: 'Usaha' },
    { accessorKey: 'jenis', header: 'Jenis' },
    { accessorKey: 'modal', header: 'Modal zakat', meta: { align: 'right' }, cell: ({ row }) => rupiah(row.original.modal) },
    { accessorKey: 'omz0', header: 'Omzet awal', meta: { align: 'right' }, cell: ({ row }) => rupiah(row.original.omz0) },
    { accessorKey: 'omzL', header: 'Omzet terakhir', meta: { align: 'right' }, cell: ({ row }) => rupiah(row.original.omzL) },
    { accessorKey: 'st', header: 'Status', cell: ({ row }) => <StatusBadge s={row.original.st} /> },
    { accessorKey: 'n', header: 'Pendampingan', meta: { align: 'right' } },
    ...(canWrite ? [{ id: 'aksi', header: '', cell: ({ row }) => <RowActions onEdit={() => { setUIdx(row.original.i); setUOpen(true) }} onDelete={() => tryDeleteUsaha(row.original.i)} /> } as ColumnDef<(typeof rows)[number]>] : []),
  ]

  const hist = d.um.flatMap((u, ui) => u.pd.map((p, pi) => ({ ...p, ui, pi, nama: mustahikName(d, u.mh), usaha: u.usaha }))).sort((a, b) => (a.d < b.d ? 1 : -1))
  const histCols: ColumnDef<(typeof hist)[number]>[] = [
    { accessorKey: 'd', header: 'Tanggal', cell: ({ row }) => tanggal(row.original.d) },
    { accessorKey: 'nama', header: 'Mustahik' },
    { accessorKey: 'usaha', header: 'Usaha' },
    { accessorKey: 'omz', header: 'Omzet', meta: { align: 'right' }, cell: ({ row }) => rupiah(row.original.omz) },
    { accessorKey: 'st', header: 'Status', cell: ({ row }) => <StatusBadge s={row.original.st} /> },
    { accessorKey: 'cat', header: 'Catatan', cell: ({ row }) => <span className="block min-w-48 whitespace-normal">{row.original.cat}</span> },
    ...(canWrite ? [{ id: 'aksi', header: '', cell: ({ row }) => <RowActions onEdit={() => { setPEdit({ u: row.original.ui, p: row.original.pi }); setPOpen(true) }} onDelete={() => setDelP({ u: row.original.ui, p: row.original.pi })} /> } as ColumnDef<(typeof hist)[number]>] : []),
  ]

  return (
    <>
      <PageHeader
        title="UMKM Binaan"
        description="Usaha binaan terbentuk otomatis dari penyaluran zakat modal usaha. Lengkapi datanya dan catat pendampingan berkala."
        actions={canWrite && d.um.length > 0 && <Button onClick={() => { setPEdit(null); setPOpen(true) }}><ClipboardPen /> Catat pendampingan</Button>}
      />
      {d.um.length === 0 ? (
        <Card>
          <EmptyState icon={Store} title="Belum ada usaha binaan">
            Catat penyaluran jenis "Penyaluran zakat modal usaha UMKM" di menu Penyaluran dan Beban Amil, maka usahanya muncul di sini.
          </EmptyState>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader className="pb-3"><CardTitle>Daftar usaha binaan</CardTitle></CardHeader>
            <DataTable columns={usahaCols} data={rows} searchable={false} pageSize={0} />
          </Card>
          <Card>
            <CardHeader className="pb-3"><CardTitle>Riwayat pendampingan</CardTitle></CardHeader>
            <DataTable columns={histCols} data={hist} emptyText="Belum ada catatan pendampingan." />
          </Card>
        </div>
      )}

      <FormDialog open={uOpen} onOpenChange={setUOpen} title="Edit data usaha" description={uEd ? `Usaha milik ${mustahikName(d, uEd.mh)}. Modal zakat mengikuti transaksi penyaluran.` : undefined} submitLabel="Perbarui" onSubmit={saveUsaha} error={uForm.error}>
        <Field label="Nama usaha" htmlFor="u-usaha" error={uForm.form.formState.errors.usaha?.message}>
          <Input id="u-usaha" {...uForm.form.register('usaha')} />
        </Field>
        <Field label="Jenis usaha" htmlFor="u-jenis">
          <Input id="u-jenis" {...uForm.form.register('jenis')} />
        </Field>
        <Field label="Omzet awal per bulan (Rp)" htmlFor="u-omz0">
          <Input id="u-omz0" type="number" min={0} {...uForm.form.register('omz0', num)} />
        </Field>
      </FormDialog>

      <FormDialog open={pOpen} onOpenChange={setPOpen} title={pEdit ? 'Edit pendampingan' : 'Catat pendampingan berkala'} submitLabel={pEdit ? 'Perbarui' : 'Simpan pendampingan'} onSubmit={savePd} error={pForm.error}>
        <Field label="Usaha binaan" htmlFor="p-u" error={pForm.form.formState.errors.u?.message}>
          <Controller control={pForm.form.control} name="u" render={({ field }) => <Select id="p-u" value={field.value} onValueChange={field.onChange} options={usahaOpts} placeholder="Pilih usaha" disabled={!!pEdit} />} />
        </Field>
        <Field label="Tanggal" htmlFor="p-d" error={pForm.form.formState.errors.d?.message}>
          <Input id="p-d" type="date" {...pForm.form.register('d')} />
        </Field>
        <Field label="Omzet bulan ini (Rp)" htmlFor="p-omz" error={pForm.form.formState.errors.omz?.message}>
          <Input id="p-omz" type="number" min={0} {...pForm.form.register('omz', { valueAsNumber: true })} />
        </Field>
        <Field label="Status" htmlFor="p-st">
          <Controller control={pForm.form.control} name="st" render={({ field }) => <Select id="p-st" value={field.value} onValueChange={field.onChange} options={STATUS.map((s) => ({ value: s, label: s }))} />} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Catatan" htmlFor="p-cat">
            <Input id="p-cat" {...pForm.form.register('cat')} />
          </Field>
        </div>
      </FormDialog>

      <ConfirmDialog open={delU >= 0} onOpenChange={(o) => !o && setDelU(-1)} title="Hapus usaha binaan?" onConfirm={() => {
        const u = d.um[delU]
        const next = structuredClone(d)
        next.um.splice(delU, 1)
        useApp.getState().replace(next, 'Hapus usaha binaan ' + mustahikName(d, u.mh))
        toast.success('Usaha binaan dihapus')
        setDelU(-1)
      }}>
        {d.um[delU]?.usaha} beserta {d.um[delU]?.pd.length} catatan pendampingannya akan dihapus.
      </ConfirmDialog>
      <ConfirmDialog open={!!delP} onOpenChange={(o) => !o && setDelP(null)} title="Hapus catatan pendampingan?" onConfirm={() => {
        if (!delP) return
        const next = structuredClone(d)
        const x = next.um[delP.u]
        x.pd.splice(delP.p, 1)
        useApp.getState().replace(next, 'Hapus pendampingan ' + mustahikName(d, x.mh))
        toast.success('Catatan dihapus')
        setDelP(null)
      }}>
        Catatan ini tidak bisa dikembalikan.
      </ConfirmDialog>
    </>
  )
}
