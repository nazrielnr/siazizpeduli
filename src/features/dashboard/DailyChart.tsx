import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { dailySeries } from '@/domain/ledger'
import { rupiah } from '@/lib/format'
import { useData } from '@/store/hooks'

const juta = (v: number) => (v >= 1e6 ? `${v / 1e6} jt` : v >= 1e3 ? `${v / 1e3} rb` : String(v))
const tip = { background: 'var(--popover)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }

export function DailyChart() {
  const data = dailySeries(useData())
  return (
    <div className="h-64 w-full" role="img" aria-label="Grafik garis penerimaan dan penyaluran per hari">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 4, right: 8, left: -8, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="tanggal" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} />
          <YAxis tickLine={false} axisLine={false} tickFormatter={juta} tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} width={52} />
          <Tooltip formatter={(v) => rupiah(Number(v))} contentStyle={tip} />
          <Legend iconType="plainline" wrapperStyle={{ fontSize: 12 }} />
          <Line type="linear" dataKey="penerimaan" name="Penerimaan" stroke="var(--chart-1)" strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} />
          <Line type="linear" dataKey="penyaluran" name="Penyaluran dan beban" stroke="var(--chart-3)" strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
