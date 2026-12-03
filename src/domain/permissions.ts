import type { Role } from './types'

export const canWrite = (r?: Role) => r === 'Administrator' || r === 'Petugas'
export const isAdmin = (r?: Role) => r === 'Administrator'

export const ROLE_INFO: Record<Role, string> = {
  Administrator: 'Semua menu, termasuk Pengaturan, Pengguna Sistem, reset data, dan impor data.',
  Petugas:
    'Menginput dan mengubah data operasional: penerimaan, penyaluran dan beban, muzaki, mustahik, UMKM binaan, arsip. Pembukuan dan laporan hanya dilihat. Tidak bisa membuka Pengaturan dan Pengguna Sistem.',
  Pimpinan:
    'Hanya melihat dashboard, data, pembukuan, dan laporan. Semua tombol input, Edit, dan Hapus disembunyikan, dan database juga menolak perubahan dari akun ini.',
}
