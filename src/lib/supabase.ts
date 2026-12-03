import { createClient } from '@supabase/supabase-js'

/*
  Pengaturan Supabase. Untuk memakai project sendiri, isi VITE_SUPABASE_URL dan
  VITE_SUPABASE_KEY (Project URL dan Publishable key) di file .env.
  Jangan memakai Secret key atau service_role.
*/
const URL = import.meta.env.VITE_SUPABASE_URL ?? 'https://scspzwshpjdzvyfehmjm.supabase.co'
const KEY = import.meta.env.VITE_SUPABASE_KEY ?? 'sb_publishable_fiFns_igsnF-oBAHhBzC-Q_JOfXPYM4'

export const supabase = createClient(URL, KEY, {
  auth: { persistSession: true, autoRefreshToken: true, storageKey: 'siaz-sb-auth' },
})

export const errorMessage = (e: unknown): string => {
  const m = String((e as { message?: string })?.message ?? e ?? 'Terjadi kesalahan.')
  if (/invalid login/i.test(m)) return 'Email atau password salah.'
  if (/not confirmed/i.test(m)) return 'Email belum dikonfirmasi. Cek kotak masuk email Anda.'
  if (/rate limit/i.test(m)) return 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.'
  if (/failed to fetch|network/i.test(m)) return 'Tidak bisa terhubung ke server. Periksa koneksi internet.'
  return m
}
