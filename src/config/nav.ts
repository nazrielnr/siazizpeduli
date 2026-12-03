import {
  Archive, ArrowLeftRight, BookOpen, BookText, FileText, HandCoins, HeartHandshake, ClipboardList,
  Briefcase, LayoutDashboard, TrendingUp, Gem, ListTree, Scale, Settings, ShieldCheck, Store, Table2, Users, Wallet, Send,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  path: string
  title: string
  icon: LucideIcon
  adminOnly?: boolean
}
export interface NavGroup {
  label?: string
  icon?: LucideIcon
  items: NavItem[]
}

export const NAV: NavGroup[] = [
  { items: [{ path: 'dashboard', title: 'Dashboard', icon: LayoutDashboard }] },
  {
    label: 'Operasional', icon: HandCoins,
    items: [
      { path: 'penerimaan', title: 'Penerimaan', icon: HandCoins },
      { path: 'pengeluaran', title: 'Penyaluran dan Beban', icon: Send },
      { path: 'muzaki', title: 'Data Muzaki', icon: Users },
      { path: 'mustahik', title: 'Data Mustahik', icon: HeartHandshake },
      { path: 'umkm', title: 'UMKM Binaan', icon: Store },
      { path: 'arsip', title: 'Arsip Dokumen', icon: Archive },
    ],
  },
  {
    label: 'Pembukuan', icon: BookText,
    items: [
      { path: 'jurnal', title: 'Jurnal Umum', icon: BookText },
      { path: 'buku-besar', title: 'Buku Besar', icon: BookOpen },
      { path: 'neraca-saldo', title: 'Neraca Saldo', icon: Scale },
      { path: 'kertas-kerja', title: 'Kertas Kerja', icon: Table2 },
      { path: 'bagan-akun', title: 'Bagan Akun', icon: ListTree },
    ],
  },
  {
    label: 'Laporan', icon: FileText,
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
    label: 'Sistem', icon: Settings,
    items: [
      { path: 'audit', title: 'Log Aktivitas Jurnal', icon: ClipboardList },
      { path: 'pengguna', title: 'Pengguna Sistem', icon: ShieldCheck, adminOnly: true },
      { path: 'pengaturan', title: 'Pengaturan', icon: Settings, adminOnly: true },
    ],
  },
]

export const navFor = (admin: boolean): NavGroup[] =>
  NAV.map((g) => ({ ...g, items: g.items.filter((i) => admin || !i.adminOnly) })).filter((g) => g.items.length)

export const findNav = (path: string) => {
  for (const g of NAV) {
    const item = g.items.find((i) => i.path === path)
    if (item) return { group: g.label, item }
  }
  return null
}
