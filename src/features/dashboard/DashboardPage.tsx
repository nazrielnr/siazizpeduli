import { Banknote, HandCoins, HeartHandshake, Send, Store, Wallet } from 'lucide-react'
import { DailyChart } from './DailyChart'
import { FundBars } from './FundBars'
import { FundDonut } from './FundDonut'
import { MenuGrid } from './MenuGrid'
import { RecentList } from './RecentList'
import { WelcomeBanner } from './WelcomeBanner'
import { StatCard } from '@/components/shared/StatCard'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { dAmil, dInfak, dZakat, sumType, totalPenyaluran, usahaStatus } from '@/domain/ledger'
import { rupiah } from '@/lib/format'
import { useData } from '@/store/hooks'

export function DashboardPage() {
  const d = useData()
  const mandiri = d.um.filter((u) => usahaStatus(u) === 'Mandiri').length
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <WelcomeBanner />
      <MenuGrid />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Transaksi terbaru</CardTitle>
            <CardDescription>Lima catatan jurnal terakhir.</CardDescription>
          </CardHeader>
          <CardContent>
            <RecentList />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Komposisi saldo dana</CardTitle>
            <CardDescription>Zakat, infak/sedekah, dan amil.</CardDescription>
          </CardHeader>
          <CardContent>
            <FundDonut />
          </CardContent>
        </Card>
      </div>

      <section aria-label="Ringkasan" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={HandCoins} label="Total penerimaan" value={rupiah(sumType(d, 'R'))} />
        <StatCard icon={Send} label="Total penyaluran" value={rupiah(totalPenyaluran(d))} />
        <StatCard icon={Wallet} label="Saldo dana zakat" value={rupiah(dZakat(d))} />
        <StatCard icon={HeartHandshake} label="Saldo dana infak/sedekah" value={rupiah(dInfak(d))} />
        <StatCard icon={Banknote} label="Saldo dana amil" value={rupiah(dAmil(d))} />
        <StatCard icon={Store} label="UMKM binaan mandiri" value={`${mandiri} dari ${d.um.length}`} />
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Penerimaan dan penyaluran per hari</CardTitle>
            <CardDescription>Tidak termasuk saldo awal.</CardDescription>
          </CardHeader>
          <CardContent>
            <DailyChart />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Saldo per dana</CardTitle>
          </CardHeader>
          <CardContent>
            <FundBars />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
