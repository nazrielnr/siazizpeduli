import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Download, RotateCcw } from 'lucide-react'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { Field } from '@/components/shared/Field'
import { PageHeader } from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { normalize } from '@/domain/normalize'
import { seed } from '@/domain/seed'
import type { AppData } from '@/domain/types'
import { useData } from '@/store/hooks'
import { useApp } from '@/store/useApp'

const OLD_KEY = 'siaz-lazis-v1'
const schema = z.object({
  nama: z.string().trim().min(1, 'Nama lembaga wajib diisi.'),
  alamat: z.string(),
  per: z.string(),
  pz: z.number({ error: 'Isi persentase.' }).min(0).max(12.5, 'Maksimal 12,5%.'),
  pi: z.number({ error: 'Isi persentase.' }).min(0).max(100),
})
type Values = z.infer<typeof schema>

const oldData = (): AppData | null => {
  try {
    const o = JSON.parse(localStorage.getItem(OLD_KEY) ?? 'null')
    return o?.cfg ? o : null
  } catch {
    return null
  }
}

export function PengaturanPage() {
  const d = useData()
  const [confirm, setConfirm] = useState<'reset' | 'import' | null>(null)
  const { register, handleSubmit, formState } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: d.cfg })
  const old = oldData()

  const save = handleSubmit((v) => {
    useApp.getState().replace({ ...d, cfg: v }, 'Ubah pengaturan lembaga')
    toast.success('Pengaturan disimpan')
  })

  const run = () => {
    if (confirm === 'reset') {
      useApp.getState().replace(normalize(seed()), 'Reset data contoh')
      toast.success('Data dikembalikan ke contoh awal')
    } else if (old) {
      const { users: _u, ...rest } = old as AppData & { users?: unknown }
      useApp.getState().replace(normalize(rest as AppData), 'Impor data dari browser lama')
      toast.success('Data dari browser ini diimpor')
    }
    setConfirm(null)
  }

  return (
    <>
      <PageHeader title="Pengaturan Lembaga" description="Identitas lembaga, periode laporan, dan persentase bagian amil." />
      <div className="flex max-w-3xl flex-col gap-4">
        <Card>
          <CardHeader><CardTitle>Lembaga</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={save} noValidate className="grid gap-4 sm:grid-cols-2">
              <Field label="Nama lembaga" htmlFor="c-nama" error={formState.errors.nama?.message}><Input id="c-nama" {...register('nama')} /></Field>
              <Field label="Alamat" htmlFor="c-alamat"><Input id="c-alamat" {...register('alamat')} /></Field>
              <Field label="Periode" htmlFor="c-per"><Input id="c-per" {...register('per')} /></Field>
              <span className="hidden sm:block" />
              <Field label="Bagian amil dari zakat (%)" htmlFor="c-pz" hint="Maksimal 12,5%." error={formState.errors.pz?.message}>
                <Input id="c-pz" type="number" step={0.5} min={0} max={12.5} {...register('pz', { valueAsNumber: true })} />
              </Field>
              <Field label="Bagian amil dari infak/sedekah (%)" htmlFor="c-pi" error={formState.errors.pi?.message}>
                <Input id="c-pi" type="number" step={0.5} min={0} max={100} {...register('pi', { valueAsNumber: true })} />
              </Field>
              <div className="sm:col-span-2"><Button type="submit">Simpan pengaturan</Button></div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Data</CardTitle>
            <CardDescription>Tindakan ini mengganti seluruh data di server.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setConfirm('reset')}><RotateCcw /> Reset data contoh</Button>
            {old && <Button variant="outline" onClick={() => setConfirm('import')}><Download /> Impor data dari browser ini</Button>}
          </CardContent>
        </Card>
      </div>
      <ConfirmDialog
        open={!!confirm}
        onOpenChange={(o) => !o && setConfirm(null)}
        title={confirm === 'reset' ? 'Kembalikan ke data contoh?' : 'Timpa data di server?'}
        confirmLabel={confirm === 'reset' ? 'Reset data' : 'Timpa data'}
        onConfirm={run}
      >
        {confirm === 'reset' ? 'Semua data di server ikut terhapus dan diganti dengan data contoh awal.' : 'Semua data di server ditimpa dengan data dari browser ini.'}
      </ConfirmDialog>
    </>
  )
}
