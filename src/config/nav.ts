import {
  ArrowLeftRight, BookOpen, BookText, Briefcase, ClipboardList, FileText, Gem, HandCoins, HeartHandshake,
  ListTree, Scale, Send, Settings, ShieldCheck, Store, Table2, TrendingUp, Users, Wallet,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  path: string
  title: string
  icon: LucideIcon
  adminOnly?: boolean
}
export interface NavGroup {
  id: string
  label: string
  desc: string
  icon: LucideIcon
  items: NavItem[]
}

export const NAV: NavGroup[] = [
  {
    id: 'operasional',
    label: 'Operasional',
    desc: 'Kelola data operasional dengan mudah dan cepat.',
    icon: HandCoins,
    items: [
      { path: 'penerimaan', title: 'Penerimaan', icon: HandCoins },
      { path: 'pengeluaran', title: 'Penyaluran dan Beban Amil', icon: Send },
      { path: 'muzaki', title: 'Data Muzaki', icon: Users },
      { path: 'mustahik', title: 'Data Mustahik', icon: HeartHandshake },
      { path: 'umkm', title: 'UMKM Binaan', icon: Store },
    ],
  },
  {
    id: 'pembukuan',
    label: 'Pembukuan',
    desc: 'Atur pencatatan keuangan dengan rapi.',
    icon: BookText,
    items: [
      { path: 'jurnal', title: 'Jurnal Umum', icon: BookText },
      { path: 'buku-besar', title: 'Buku Besar', icon: BookOpen },
      { path: 'neraca-saldo', title: 'Neraca Saldo', icon: Scale },
      { path: 'kertas-kerja', title: 'Kertas Kerja', icon: Table2 },
      { path: 'bagan-akun', title: 'Daftar Akun', icon: ListTree },
    ],
  },
  {
    id: 'laporan',
    label: 'Laporan',
    desc: 'Lihat laporan keuangan secara lengkap dan akurat.',
    icon: FileText,
    items: [
      { path: 'posisi', title: 'Posisi Keuangan', icon: Briefcase },
      { path: 'aktivitas', title: 'Penghimpunan dan Penyaluran', icon: TrendingUp },
      { path: 'perubahan-dana', title: 'Perubahan Dana', icon: ArrowLeftRight },
      { path: 'arus-kas', title: 'Arus Kas', icon: Wallet },
      { path: 'rincian-aset', title: 'Rincian Aset', icon: Gem },
      { path: 'calk', title: 'CALK', icon: FileText },
    ],
  },
  {
    id: 'sistem',
    label: 'Sistem',
    desc: 'Kelola sistem aplikasi dengan aman.',
    icon: Settings,
    items: [
      { path: 'audit', title: 'Log Aktivitas Jurnal', icon: ClipboardList },
      { path: 'pengguna', title: 'Kelola Akun', icon: ShieldCheck, adminOnly: true },
      { path: 'pengaturan', title: 'Pengaturan Lembaga', icon: Settings, adminOnly: true },
    ],
  },
]

export const navFor = (admin: boolean): NavGroup[] =>
  NAV.map((g) => ({ ...g, items: g.items.filter((i) => admin || !i.adminOnly) })).filter((g) => g.items.length)

export const findGroup = (id: string) => NAV.find((g) => g.id === id)

export const findNav = (path: string) => {
  for (const group of NAV) {
    const item = group.items.find((i) => i.path === path)
    if (item) return { group, item }
  }
  return null
}
