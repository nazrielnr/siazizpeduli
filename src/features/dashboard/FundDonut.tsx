import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { dAmil, dInfak, dZakat } from '@/domain/ledger'
import { rupiah } from '@/lib/format'
import { useData } from '@/store/hooks'

const COLORS = ['var(--chart-1)', 'var(--chart-3)', 'var(--chart-2)']

export function FundDonut() {
  const d = useData()
  const all = [
    { name: 'Zakat', value: dZakat(d) },
    { name: 'Infak/Sedekah', value: dInfak(d) },
    { name: 'Amil', value: dAmil(d) },
  ]
  const total = all.reduce((s, x) => s + x.value, 0)
  if (!total) return <p className="text-sm text-muted-foreground">Belum ada saldo dana.</p>
  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
      <div className="relative size-48 max-w-full shrink-0" role="img" aria-label="Grafik donat komposisi saldo dana">
        <ResponsiveContainer>
          <PieChart>
            <Pie data={all.filter((x) => x.value > 0)} dataKey="value" nameKey="name" innerRadius={62} outerRadius={90} startAngle={90} endAngle={-270} stroke="var(--card)" strokeWidth={2} isAnimationActive={false}>
              {all.map((x, i) => x.value > 0 && <Cell key={x.name} fill={COLORS[i]} />)}
            </Pie>
            <Tooltip formatter={(v) => rupiah(Number(v))} contentStyle={{ background: 'var(--popover)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="tabular text-sm font-semibold">{rupiah(total)}</p>
          </div>
        </div>
      </div>
      <ul className="flex w-full max-w-56 flex-col gap-3 text-sm">
        {all.map((x, i) => (
          <li key={x.name} className="flex items-center gap-2">
            <span className="size-2.5 rounded-full" style={{ background: COLORS[i] }} />
            <span className="flex-1">{x.name}</span>
            <span className="tabular font-medium">{((x.value / total) * 100).toFixed(1).replace('.', ',')}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
