import { useEffect, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Field } from '@/components/shared/Field'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { isEligible } from '@/domain/ledger'
import { JENIS_IN, JENIS_OUT, NEEDS_MUSTAHIK, amilShare, saveTransaction, toInput, type TrxKind } from '@/domain/transactions'
import { rupiah, todayISO } from '@/lib/format'
import { useApp } from '@/store/useApp'
import { useData } from '@/store/hooks'

const schema = z
  .object({
    tgl: z.string().min(1, 'Tanggal wajib diisi.'),
    jenis: z.string().min(1, 'Pilih jenis.'),
    via: z.enum(['1101', '1102']),
    jml: z.number({ error: 'Isi jumlah.' }).positive('Jumlah harus lebih dari 0.'),
    mz: z.string().optional(),
    bukti: z.string().optional(),
    mh: z.string().optional(),
    ket: z.string().optional(),
    dok: z.string().optional(),
  })
type Values = z.infer<typeof schema>

interface Props {
  kind: TrxKind
  open: boolean
  onOpenChange: (o: boolean) => void
  editId?: string | null
}

export function TransactionDialog({ kind, open, onOpenChange, editId }: Props) {
  const d = useData()
  const masuk = kind === 'in'
  const jenisOpts = masuk ? JENIS_IN : JENIS_OUT
  const editing = editId ? d.j.find((e) => e.id === editId) : undefined
  const [formError, setFormError] = useState('')

  const blank: Values = { tgl: todayISO(), jenis: jenisOpts[0].value, via: '1102', jml: NaN, mz: '', bukti: '', mh: '', ket: '', dok: '' }
  const { register, control, handleSubmit, reset, formState } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: blank })

  useEffect(() => {
    if (!open) return
    setFormError('')
    const x = editing ? toInput(editing, kind) : null
    const dok = editId ? d.ar.find((a) => a[0] === editId)?.[1] ?? '' : ''
    reset(x ? { tgl: x.tgl, jenis: x.jenis, via: x.via, jml: x.jml, mz: x.mz ?? '', bukti: x.bukti ?? '', mh: x.mh ?? '', ket: x.ket ?? '', dok } : blank)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editId])

  const jenis = useWatch({ control, name: 'jenis' })
  const jml = useWatch({ control, name: 'jml' })
  const needMh = !masuk && NEEDS_MUSTAHIK.includes(jenis)
  const mhOptions = d.mh.filter((m) => isEligible(m) || m.id === editing?.mh).map((m) => ({ value: m.id, label: `${m.nama} (${m.asnaf})` }))
  const preview = masuk && jml > 0 ? amilShare(d, jenis, jml) : null

  const submit = (v: Values) => {
    if (needMh && !v.mh) return setFormError('Pilih mustahik penerima yang layak. Tambahkan dulu di menu Data Mustahik bila belum ada.')
    const r = saveTransaction(d, { kind, ...v, via: v.via, mh: needMh ? v.mh : undefined }, editId ?? undefined)
    const err = useApp.getState().apply(r)
    if (err) return setFormError(err)
    toast.success(editId ? 'Transaksi diperbarui' : 'Transaksi disimpan')
    if (r.ok && r.note) toast.info(r.note, { duration: 7000 })
    onOpenChange(false)
  }

  const title = (editId ? 'Edit ' : 'Catat ') + (masuk ? 'penerimaan' : 'penyaluran dan beban')
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby="trx-desc">
        <DialogHeader>
          <DialogTitle>{title}{editId ? ` ${editId}` : ''}</DialogTitle>
          <DialogDescription id="trx-desc">
            {masuk ? 'Bagian amil dipisahkan otomatis sesuai persentase di Pengaturan.' : 'Saldo dana dan saldo kas/bank dicek otomatis sebelum transaksi disimpan.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(submit)} className="flex min-h-0 flex-1 flex-col" noValidate>
          <div className="grid gap-4 overflow-y-auto px-6 py-4 sm:grid-cols-2">
            <Field label="Tanggal" htmlFor="tgl" error={formState.errors.tgl?.message}>
              <Input id="tgl" type="date" {...register('tgl')} />
            </Field>
            <Field label="Jenis" htmlFor="jenis" error={formState.errors.jenis?.message}>
              <Controller control={control} name="jenis" render={({ field }) => <Select id="jenis" value={field.value} onValueChange={field.onChange} options={jenisOpts} />} />
            </Field>
            {masuk ? (
              <Field label="Nama penyetor" htmlFor="mz">
                <Input id="mz" list="dl-muzaki" autoComplete="off" placeholder="Ketik nama, pilih dari saran" {...register('mz')} />
                <datalist id="dl-muzaki">
                  {d.mz.map((m) => (
                    <option key={m.nama} value={m.nama} />
                  ))}
                </datalist>
              </Field>
            ) : (
              <Field label="Mustahik penerima" htmlFor="mh" hint={needMh ? 'Hanya mustahik yang layak.' : 'Tidak diperlukan untuk jenis ini.'}>
                <Controller control={control} name="mh" render={({ field }) => <Select id="mh" value={field.value ?? ''} onValueChange={field.onChange} options={mhOptions} disabled={!needMh} placeholder="Pilih mustahik" />} />
              </Field>
            )}
            <Field label="Melalui" htmlFor="via">
              <Controller control={control} name="via" render={({ field }) => <Select id="via" value={field.value} onValueChange={field.onChange} options={[{ value: '1101', label: 'Kas' }, { value: '1102', label: 'Bank' }]} />} />
            </Field>
            <Field label="Jumlah (Rp)" htmlFor="jml" error={formState.errors.jml?.message}>
              <Input id="jml" type="number" min={1} inputMode="numeric" aria-invalid={!!formState.errors.jml} {...register('jml', { valueAsNumber: true })} />
            </Field>
            {masuk && (
              <Field label="No. bukti setor" htmlFor="bukti">
                <Input id="bukti" {...register('bukti')} />
              </Field>
            )}
            <div className="sm:col-span-2">
              <Field label="Dokumen pendukung" htmlFor="dok" hint="Nama atau nomor dokumen, misalnya kuitansi atau bukti transfer. Tersimpan bersama transaksi.">
                <Input id="dok" placeholder="Opsional" {...register('dok')} />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Keterangan" htmlFor="ket" hint="Kosongkan untuk keterangan otomatis.">
                <Input id="ket" {...register('ket')} />
              </Field>
            </div>
            {preview && (
              <div className="rounded-lg bg-accent/60 p-3 text-sm sm:col-span-2" aria-live="polite">
                <p>
                  Bagian amil {preview.pct}%: <b className="tabular">{rupiah(preview.amil)}</b>
                </p>
                <p>
                  Masuk dana {jenis === '4101' ? 'zakat' : 'infak/sedekah'}: <b className="tabular">{rupiah(preview.net)}</b>
                </p>
              </div>
            )}
            {formError && (
              <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive sm:col-span-2">
                {formError}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit">{editId ? 'Perbarui transaksi' : 'Simpan transaksi'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
