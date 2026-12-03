import type { ColumnDef } from '@tanstack/react-table'
import { DataTable } from '@/components/shared/DataTable'
import { PageHeader } from '@/components/shared/PageHeader'
import { ReportSheet } from '@/components/shared/ReportSheet'
import { ReportTable, type ReportRow } from '@/components/shared/ReportTable'
import { Card, CardContent } from '@/components/ui/card'
import { COA } from '@/domain/coa'
import { balance, cashFlow, dAmil, dInfak, dZakat, isEligible, surplus, sumType, usahaStatus } from '@/domain/ledger'
import type { AccountType, AppData } from '@/domain/types'
import { rupiah } from '@/lib/format'
import { useData } from '@/store/hooks'

const list = (d: AppData, t: AccountType): ReportRow[] => COA.filter((a) => a[2] === t).map((a) => ({ label: `${a[0]} ${a[1]}`, value: balance(d, a[0]) }))

export function PosisiPage() {
  const d = useData()
  const A = sumType(d, 'A'), L = sumType(d, 'L')
  const tot = L + dZakat(d) + dInfak(d) + dAmil(d)
  const ok = Math.round(A) === Math.round(tot)
  const rows: ReportRow[] = [
    { label: 'ASET', section: true }, ...list(d, 'A'), { label: 'Total aset', value: A, strong: true },
    { label: 'LIABILITAS', section: true }, ...list(d, 'L'),
    { label: 'SALDO DANA', section: true },
    { label: 'Dana Zakat', value: dZakat(d) }, { label: 'Dana Infak/Sedekah', value: dInfak(d) }, { label: 'Dana Amil', value: dAmil(d) },
    { label: 'Total liabilitas dan saldo dana', value: tot, strong: true },
  ]
  return (
    <>
      <PageHeader title="Posisi Keuangan" description="Aset, liabilitas, dan saldo dana pada akhir periode." />
      <ReportSheet title="Laporan Posisi Keuangan"><ReportTable rows={rows} note={{ ok, text: ok ? 'Seimbang: aset sama dengan liabilitas ditambah saldo dana' : 'Tidak seimbang' }} /></ReportSheet>
    </>
  )
}

export function AktivitasPage() {
  const d = useData()
  const rows: ReportRow[] = [
    { label: 'PENGHIMPUNAN DANA', section: true }, ...list(d, 'R'), { label: 'Total penghimpunan', value: sumType(d, 'R'), strong: true },
    { label: 'PENYALURAN DAN BEBAN', section: true }, ...list(d, 'E'), { label: 'Total penyaluran dan beban', value: sumType(d, 'E'), strong: true },
    { label: 'Surplus (defisit)', value: surplus(d), strong: true },
  ]
  return (
    <>
      <PageHeader title="Penghimpunan dan Penyaluran" description="Penerimaan dana dan penyaluran serta beban selama periode." />
      <ReportSheet title="Laporan Penghimpunan dan Penyaluran Dana"><ReportTable rows={rows} /></ReportSheet>
    </>
  )
}

type DanaRow = { dana: string; v: number[] }
export function PerubahanDanaPage() {
  const d = useData()
  const b = (c: string) => balance(d, c)
  const rows: DanaRow[] = [
    { dana: 'Dana Zakat', v: [b('3101'), b('4101'), b('5101') + b('5103'), dZakat(d)] },
    { dana: 'Dana Infak/Sedekah', v: [b('3102'), b('4102'), b('5102'), dInfak(d)] },
    { dana: 'Dana Amil', v: [b('3103'), b('4103') + b('4104'), b('5201') + b('5202') + b('5203'), dAmil(d)] },
  ]
  const tot = [0, 1, 2, 3].map((i) => rows.reduce((s, r) => s + r.v[i], 0))
  const heads = ['Saldo awal', 'Penerimaan neto', 'Penyaluran dan beban', 'Saldo akhir']
  const columns: ColumnDef<DanaRow>[] = [
    { accessorKey: 'dana', header: 'Dana', footer: 'Total' },
    ...heads.map((h, i): ColumnDef<DanaRow> => ({ id: h, header: h, meta: { align: 'right' }, cell: ({ row }) => rupiah(row.original.v[i]), footer: rupiah(tot[i]) })),
  ]
  return (
    <>
      <PageHeader title="Perubahan Dana" description="Pergerakan saldo tiap dana dari awal sampai akhir periode." />
      <ReportSheet title="Laporan Perubahan Dana">
        <DataTable columns={columns} data={rows} searchable={false} pageSize={0} footer />
        <p className="border-t px-5 py-3 text-xs text-muted-foreground">
          Penerimaan neto dana zakat dan infak/sedekah sudah dikurangi bagian amil ({d.cfg.pz}% dan {d.cfg.pi}%). Bagian amil tampil sebagai penerimaan dana amil.
        </p>
      </ReportSheet>
    </>
  )
}

export function ArusKasPage() {
  const d = useData()
  const c = cashFlow(d)
  const rows: ReportRow[] = [
    { label: 'ARUS KAS AKTIVITAS OPERASI', section: true },
    { label: 'Penerimaan dana (zakat, infak/sedekah)', value: c.a }, { label: 'Penyaluran dan beban operasional', value: c.o },
    { label: 'Kas bersih operasi', value: c.a + c.o, strong: true },
    { label: 'ARUS KAS AKTIVITAS INVESTASI', section: true },
    { label: 'Pembelian peralatan', value: c.i },
    { label: 'Kenaikan (penurunan) kas', value: c.a + c.o + c.i, strong: true },
    { label: 'Kas dan bank awal periode', value: c.b },
    { label: 'Kas dan bank akhir periode', value: c.a + c.o + c.i + c.b, strong: true },
  ]
  return (
    <>
      <PageHeader title="Arus Kas" description="Pergerakan kas dan bank dari aktivitas operasi dan investasi." />
      <ReportSheet title="Laporan Arus Kas"><ReportTable rows={rows} /></ReportSheet>
    </>
  )
}

export function RincianAsetPage() {
  const d = useData()
  const A = sumType(d, 'A')
  const rows = COA.filter((a) => a[2] === 'A').map((a) => ({ kode: a[0], aset: a[1], saldo: balance(d, a[0]), pct: A ? ((balance(d, a[0]) / A) * 100).toFixed(1) + '%' : '-' }))
  const columns: ColumnDef<(typeof rows)[number]>[] = [
    { accessorKey: 'kode', header: 'Kode', footer: '' },
    { accessorKey: 'aset', header: 'Aset', footer: 'Total aset' },
    { accessorKey: 'saldo', header: 'Saldo', meta: { align: 'right' }, cell: ({ row }) => rupiah(row.original.saldo), footer: rupiah(A) },
    { accessorKey: 'pct', header: 'Persentase', meta: { align: 'right' }, footer: '100%' },
  ]
  return (
    <>
      <PageHeader title="Rincian Aset" description="Komposisi aset pada akhir periode." />
      <ReportSheet title="Rincian Aset"><DataTable columns={columns} data={rows} searchable={false} pageSize={0} footer /></ReportSheet>
    </>
  )
}

export function CalkPage() {
  const d = useData()
  const A = sumType(d, 'A')
  const nl = d.mh.filter(isEligible).length
  const mand = d.um.filter((u) => usahaStatus(u) === 'Mandiri').length
  const sections: [string, string][] = [
    ['1. Gambaran umum', `${d.cfg.nama} adalah lembaga amil yang menghimpun dan menyalurkan zakat, infak, dan sedekah di ${d.cfg.alamat}, termasuk program zakat produktif berupa bantuan modal usaha UMKM bagi mustahik.`],
    ['2. Dasar penyusunan', 'Laporan disusun berdasarkan PSAK 109 tentang akuntansi zakat dan infak/sedekah. Basis pencatatan adalah akrual dengan satuan Rupiah.'],
    ['3. Kebijakan akuntansi', `Penerimaan diakui saat dana diterima dan dicatat ke dana yang sesuai. Bagian amil sebesar ${d.cfg.pz}% dari zakat dan ${d.cfg.pi}% dari infak/sedekah dipisahkan ke dana amil. Penyaluran diakui saat dana diserahkan kepada mustahik. Peralatan disusutkan dengan metode garis lurus.`],
    ['4. Rincian akun penting', `Kas dan bank: ${rupiah(balance(d, '1101') + balance(d, '1102'))}. Total aset: ${rupiah(A)}. Saldo dana zakat: ${rupiah(dZakat(d))}. Saldo dana infak/sedekah: ${rupiah(dInfak(d))}. Saldo dana amil: ${rupiah(dAmil(d))}.`],
    ['5. Mustahik dan program UMKM', `Terdapat ${d.mh.length} mustahik terdaftar, ${nl} di antaranya dinilai layak. Dana modal usaha disalurkan kepada ${d.um.length} usaha binaan, ${mand} di antaranya sudah mandiri.`],
    ['6. Peristiwa setelah periode pelaporan', 'Tidak ada peristiwa material setelah tanggal pelaporan.'],
  ]
  return (
    <>
      <PageHeader title="CALK" description="Catatan atas Laporan Keuangan." />
      <ReportSheet title="Catatan atas Laporan Keuangan (CALK)">
        <Card className="rounded-none border-0 shadow-none">
          <CardContent className="flex max-w-3xl flex-col gap-5">
            {sections.map(([h, p]) => (
              <section key={h}>
                <h3 className="mb-1 text-sm font-semibold">{h}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{p}</p>
              </section>
            ))}
          </CardContent>
        </Card>
      </ReportSheet>
    </>
  )
}
