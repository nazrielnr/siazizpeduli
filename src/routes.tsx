import { lazy, type ComponentType, type ReactElement } from 'react'
import { TransactionPage } from '@/features/transaksi/TransactionPage'

/** Muat halaman saat dibuka supaya bundel awal tetap kecil. */
const page = <K extends string>(load: () => Promise<{ [P in K]: ComponentType }>, name: K) =>
  lazy(() => load().then((m) => ({ default: m[name] })))

const DashboardPage = page(() => import('@/features/dashboard/DashboardPage'), 'DashboardPage')
const CategoryPage = page(() => import('@/features/menu/CategoryPage'), 'CategoryPage')
const MuzakiPage = page(() => import('@/features/master/MuzakiPage'), 'MuzakiPage')
const MustahikPage = page(() => import('@/features/master/MustahikPage'), 'MustahikPage')
const UmkmPage = page(() => import('@/features/master/UmkmPage'), 'UmkmPage')
const JurnalPage = page(() => import('@/features/pembukuan/JurnalPage'), 'JurnalPage')
const BukuBesarPage = page(() => import('@/features/pembukuan/BukuBesarPage'), 'BukuBesarPage')
const NeracaSaldoPage = page(() => import('@/features/pembukuan/NeracaSaldoPage'), 'NeracaSaldoPage')
const KertasKerjaPage = page(() => import('@/features/pembukuan/KertasKerjaPage'), 'KertasKerjaPage')
const BaganAkunPage = page(() => import('@/features/pembukuan/BaganAkunPage'), 'BaganAkunPage')
const ArusKasPage = page(() => import('@/features/laporan/LaporanPages'), 'ArusKasPage')
const AktivitasPage = page(() => import('@/features/laporan/LaporanPages'), 'AktivitasPage')
const CalkPage = page(() => import('@/features/laporan/LaporanPages'), 'CalkPage')
const PerubahanDanaPage = page(() => import('@/features/laporan/LaporanPages'), 'PerubahanDanaPage')
const PosisiPage = page(() => import('@/features/laporan/LaporanPages'), 'PosisiPage')
const RincianAsetPage = page(() => import('@/features/laporan/LaporanPages'), 'RincianAsetPage')
const AuditPage = page(() => import('@/features/sistem/AuditPage'), 'AuditPage')
const PenggunaPage = page(() => import('@/features/sistem/PenggunaPage'), 'PenggunaPage')
const PengaturanPage = page(() => import('@/features/sistem/PengaturanPage'), 'PengaturanPage')

export const routes: { path: string; element: ReactElement }[] = [
  { path: 'dashboard', element: <DashboardPage /> },
  { path: 'menu/:group', element: <CategoryPage /> },
  { path: 'penerimaan', element: <TransactionPage kind="in" /> },
  { path: 'pengeluaran', element: <TransactionPage kind="out" /> },
  { path: 'muzaki', element: <MuzakiPage /> },
  { path: 'mustahik', element: <MustahikPage /> },
  { path: 'umkm', element: <UmkmPage /> },
  { path: 'jurnal', element: <JurnalPage /> },
  { path: 'buku-besar', element: <BukuBesarPage /> },
  { path: 'neraca-saldo', element: <NeracaSaldoPage /> },
  { path: 'kertas-kerja', element: <KertasKerjaPage /> },
  { path: 'bagan-akun', element: <BaganAkunPage /> },
  { path: 'posisi', element: <PosisiPage /> },
  { path: 'aktivitas', element: <AktivitasPage /> },
  { path: 'perubahan-dana', element: <PerubahanDanaPage /> },
  { path: 'arus-kas', element: <ArusKasPage /> },
  { path: 'rincian-aset', element: <RincianAsetPage /> },
  { path: 'calk', element: <CalkPage /> },
  { path: 'audit', element: <AuditPage /> },
  { path: 'pengguna', element: <PenggunaPage /> },
  { path: 'pengaturan', element: <PengaturanPage /> },
]
