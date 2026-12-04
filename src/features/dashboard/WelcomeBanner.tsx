import { CalendarDays } from 'lucide-react'
import { useApp } from '@/store/useApp'

const hari = () => new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

export function WelcomeBanner() {
  const nama = useApp((s) => s.user?.nama) ?? ''
  const first = nama.split(' ')[0]
  return (
    <section className="rounded-2xl border bg-gradient-to-br from-accent via-accent/50 to-card p-6">
      <h1 className="text-2xl font-semibold tracking-tight">Selamat datang, {first}!</h1>
      <p className="mt-1 text-sm text-muted-foreground">Semoga hari ini penuh keberkahan dalam berbagi kebaikan.</p>
      <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium shadow-xs">
        <CalendarDays className="size-3.5 text-primary" /> {hari()}
      </p>
    </section>
  )
}
