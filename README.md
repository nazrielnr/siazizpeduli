# SIAZ Center LAZIS-Kudus

Sistem Informasi Akuntansi Zakat: penerimaan, penyaluran, pembukuan, dan laporan keuangan (PSAK 109).

## Stack

- Vite, React 19, TypeScript
- Tailwind CSS 4 dengan komponen gaya shadcn/ui (Radix UI, class-variance-authority)
- lucide-react (ikon), Recharts (grafik), TanStack Table (tabel), Sonner (notifikasi)
- React Router (hash router, cocok untuk GitHub Pages)
- React Hook Form + Zod (form dan validasi)
- Zustand (state), Supabase (auth dan database)

## Struktur

```
src/
  domain/       aturan akuntansi murni (bagan akun, buku besar, transaksi, izin peran)
  store/        state aplikasi, sinkronisasi Supabase, deteksi konflik
  lib/          klien Supabase, format rupiah/tanggal
  components/
    ui/         komponen dasar (button, input, select, dialog, table, ...)
    layout/     AppShell, sidebar, topbar
    shared/     DataTable, FormDialog, StatCard, ReportSheet, ...
  features/     satu folder per area: auth, dashboard, transaksi, master, pembukuan, laporan, sistem
  config/nav.ts daftar menu dan ikon
```

## Peran

| Peran | Hak akses |
| --- | --- |
| Administrator | Semua menu, termasuk Pengaturan Lembaga, Kelola Akun, reset dan impor data |
| Petugas | Input dan ubah data operasional. Pembukuan dan laporan hanya dilihat. Tanpa Pengaturan Lembaga dan Kelola Akun |
| Pimpinan | Hanya melihat. Semua tombol input, Edit, dan Hapus disembunyikan. Database juga harus menolak perubahan (RLS) |

## Menjalankan

```bash
npm install
npm run dev      # pengembangan
npm run build    # hasil di dist/
```

Untuk project Supabase sendiri, buat `.env` berisi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_KEY` (publishable key, jangan secret key).

## Deploy

Workflow `.github/workflows/deploy.yml` membangun dan menerbitkan ke GitHub Pages saat push ke `main`.
Di Settings > Pages, pilih Source: GitHub Actions.
