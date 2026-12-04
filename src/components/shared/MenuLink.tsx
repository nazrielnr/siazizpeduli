import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

/** Kartu menu: ikon, judul, keterangan opsional, dan tombol panah. */
export function MenuLink({ to, icon: Icon, title, desc, hint, big }: { to: string; icon: LucideIcon; title: string; desc?: string; hint?: string; big?: boolean }) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-3 rounded-xl border bg-card p-4 shadow-xs outline-none transition-colors hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring data-[big=true]:flex-col data-[big=true]:items-start data-[big=true]:gap-4 data-[big=true]:p-5"
      data-big={big}
    >
      <span className={big ? 'grid size-12 place-items-center rounded-xl bg-accent text-accent-foreground' : 'grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground'}>
        <Icon className={big ? 'size-6' : 'size-5'} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        {desc && <span className="mt-0.5 block text-sm text-muted-foreground">{desc}</span>}
        {hint && <span className="mt-0.5 block text-xs text-muted-foreground">{hint}</span>}
      </span>
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:translate-x-0.5">
        <ArrowRight className="size-4" />
      </span>
    </Link>
  )
}
