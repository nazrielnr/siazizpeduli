import { HandCoins, HeartHandshake, Banknote, Send, Store, Wallet } from 'lucide-react'
import { DailyChart } from './DailyChart'
import { FundBars } from './FundBars'
import { FundDonut } from './FundDonut'
import { Shortcuts } from './Shortcuts'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatCard } from '@/components/shared/StatCard'
import { DataTable } from '@/components/shared/DataTable'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { dAmil, dInfak, dZakat, isOpening, sumType, totalPenyaluran, usahaStatus } from '@/domain/ledger'
import type { Journal } from '@/domain/types'
import { rupiah, tanggal } from '@/lib/format'
import { useData } from '@/store/hooks'
import type { ColumnDef } from '@tanstack/react-table'

const columns: ColumnDef<Journal>[] = [
  { accessorKey: 'd', header: 'Tanggal', cell: ({ row }) => tanggal(row.original.d) },
  { accessorKey: 'id', header: 'Ref' },
  { accessorKey: 'ket', header: 'Keterangan' },
  { id: 'nilai', header: 'Nilai', meta: { align: 'right' }, cell: ({ row }) => rupiah(row.original.l.reduce((s, x) => s + x[1], 0)) },
]

export function DashboardPage() {
  const d = useData()
  const recent = d.j.filter((e) => !isOpening(e)).slice(-6).reverse()
  const mandiri = d.um.filter((u) => usahaStatus(u) === 'Mandiri').length
  return (
    <>
      <PageHeader title="Dashboard" description={`Ringkasan dana ${d.cfg.nama}, periode ${d.cfg.per}.`} />
      <Shortcuts />
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={HandCoins} label="Total penerimaan" value={rupiah(sumType(d, 'R'))} />
        <StatCard icon={Send} label="Total penyaluran" value={rupiah(totalPenyaluran(d))} />
        <StatCard icon={Wallet} label="Saldo dana zakat" value={rupiah(dZakat(d))} />
        <StatCard icon={HeartHandshake} label="Saldo dana infak/sedekah" value={rupiah(dInfak(d))} />
        <StatCard icon={Banknote} label="Saldo dana amil" value={rupiah(dAmil(d))} />
        <StatCard icon={Store} label="UMKM binaan mandiri" value={`${mandiri} dari ${d.um.length}`} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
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

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Komposisi saldo dana</CardTitle>
          <CardDescription>Zakat, infak/sedekah, dan amil.</CardDescription>
        </CardHeader>
        <CardContent>
          <FundDonut />
        </CardContent>
      </Card>

      <Card className="mt-4">
        <CardHeader className="pb-3">
          <CardTitle>Transaksi terbaru</CardTitle>
        </CardHeader>
        <DataTable columns={columns} data={recent} searchable={false} pageSize={0} />
      </Card>
    </>
  )
}
