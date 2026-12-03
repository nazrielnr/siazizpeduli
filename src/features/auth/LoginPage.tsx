import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { LoaderCircle, Lock, Mail, NotebookPen, ShieldCheck, Sprout } from 'lucide-react'
import { Brand } from '@/components/layout/Brand'
import { Field } from '@/components/shared/Field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useApp } from '@/store/useApp'

const schema = z.object({
  email: z.string().min(1, 'Email wajib diisi.').email('Format email belum benar.'),
  password: z.string().min(1, 'Password wajib diisi.'),
})
type Values = z.infer<typeof schema>

const POINTS = [
  { icon: NotebookPen, title: 'Pembukuan sesuai PSAK 109', text: 'Jurnal, buku besar, dan laporan keuangan tersusun otomatis.' },
  { icon: Sprout, title: 'Penyaluran dan UMKM binaan', text: 'Pantau mustahik, modal usaha, dan perkembangan pendampingan.' },
  { icon: ShieldCheck, title: 'Hak akses per peran', text: 'Administrator, Petugas, dan Pimpinan punya batas yang jelas.' },
]

export function LoginPage() {
  const loginError = useApp((s) => s.loginError)
  const [busy, setBusy] = useState(false)
  const { register, handleSubmit, formState } = useForm<Values>({ resolver: zodResolver(schema) })

  const onSubmit = async (v: Values) => {
    setBusy(true)
    await useApp.getState().login(v.email, v.password)
    setBusy(false)
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <section className="hidden flex-col justify-between bg-accent/60 p-12 lg:flex">
        <Brand subtitle="Sistem Informasi Akuntansi Zakat" />
        <div className="max-w-md">
          <h1 className="text-4xl leading-tight font-semibold tracking-tight text-balance">Zakat tercatat rapi, dana tersalur tepat.</h1>
          <ul className="mt-10 flex flex-col gap-6">
            {POINTS.map((p) => (
              <li key={p.title} className="flex gap-3">
                <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-background text-primary shadow-xs">
                  <p.icon className="size-4.5" />
                </div>
                <div>
                  <p className="font-medium">{p.title}</p>
                  <p className="text-sm text-muted-foreground">{p.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-muted-foreground">LAZIS Kudus</p>
      </section>

      <section className="flex items-center justify-center p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="flex w-full max-w-sm flex-col gap-5" noValidate>
          <div className="lg:hidden">
            <Brand subtitle="Sistem Informasi Akuntansi Zakat" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Masuk</h2>
            <p className="mt-1 text-sm text-muted-foreground">Gunakan akun yang dibuat oleh Administrator.</p>
          </div>
          <Field label="Email" htmlFor="email" error={formState.errors.email?.message}>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="email" type="email" autoComplete="username" placeholder="nama@lazis-kudus.id" className="pl-9" aria-invalid={!!formState.errors.email} {...register('email')} />
            </div>
          </Field>
          <Field label="Password" htmlFor="password" error={formState.errors.password?.message}>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="password" type="password" autoComplete="current-password" className="pl-9" aria-invalid={!!formState.errors.password} {...register('password')} />
            </div>
          </Field>
          {loginError && (
            <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {loginError}
            </p>
          )}
          <Button type="submit" size="lg" disabled={busy}>
            {busy && <LoaderCircle className="animate-spin" />} Masuk
          </Button>
        </form>
      </section>
    </div>
  )
}
