import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { dAmil, dInfak, dZakat } from '@/domain/ledger'
import { rupiah } from '@/lib/format'
import { useData } from '@/store/hooks'

const COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)']

export function FundDonut() {
  const d = useData()
  const items = [
    { name: 'Dana Zakat', value: dZakat(d) },
    { name: 'Dana Infak/Sedekah', value: dInfak(d) },
    { name: 'Dana Amil', value: dAmil(d) },
  ].filter((x) => x.value > 0)
  const total = items.reduce((s, x) => s + x.value, 0)
  if (!total) return <p className="text-sm text-muted-foreground">Belum ada saldo dana.</p>
  return (
    <div className="flex flex-col gap-4">
      <div className="h-40" role="img" aria-label="Komposisi saldo dana">
        <ResponsiveContainer>
          <PieChart>
            <Pie data={items} dataKey="value" nameKey="name" innerRadius={50} outerRadius={72} paddingAngle={2} isAnimationActive={false} stroke="var(--card)" strokeWidth={2}>
              {items.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(v) => rupiah(Number(v))}
              contentStyle={{ background: 'var(--popover)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12, color: 'var(--popover-foreground)' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="flex flex-col gap-2 text-sm">
        {items.map((x, i) => (
          <li key={x.name} className="flex items-center gap-2">
            <span className="size-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
            <span className="flex-1">{x.name}</span>
            <span className="tabular text-muted-foreground">{((x.value / total) * 100).toFixed(1)}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
