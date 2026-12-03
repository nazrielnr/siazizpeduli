import { HandHeart } from 'lucide-react'

export function Brand({ subtitle }: { subtitle?: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
        <HandHeart className="size-5" />
      </div>
      <div className="min-w-0 leading-tight">
        <p className="text-sm font-semibold">SIAZ Center</p>
        {subtitle && <p className="truncate text-xs text-muted-foreground">{subtitle}</p>}
      </div>
    </div>
  )
}
