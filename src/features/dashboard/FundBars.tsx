import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { dAmil, dInfak, dZakat } from '@/domain/ledger'
import { rupiah } from '@/lib/format'
import { useData } from '@/store/hooks'

const juta = (v: number) => (v >= 1e6 ? `${v / 1e6} jt` : v >= 1e3 ? `${v / 1e3} rb` : String(v))

export function FundBars() {
  const d = useData()
  const data = [
    { name: 'Zakat', saldo: dZakat(d) },
    { name: 'Infak', saldo: dInfak(d) },
    { name: 'Amil', saldo: dAmil(d) },
  ]
  return (
    <div className="h-64 w-full" role="img" aria-label="Grafik batang komposisi saldo dana">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 4, right: 8, left: -8, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
          <YAxis tickLine={false} axisLine={false} tickFormatter={juta} tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} width={52} />
          <Tooltip
            cursor={{ fill: 'var(--accent)' }}
            formatter={(v) => rupiah(Number(v))}
            contentStyle={{ background: 'var(--popover)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
          />
          <Bar dataKey="saldo" name="Saldo" fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={48} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
