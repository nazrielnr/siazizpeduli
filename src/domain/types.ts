export type AccountType = 'A' | 'L' | 'D' | 'R' | 'E'
export type Role = 'Administrator' | 'Petugas' | 'Pimpinan'

/** Satu baris jurnal: [kode akun, debit, kredit] */
export type Line = [code: string, debit: number, credit: number]

export interface Journal {
  id: string
  d: string
  ket: string
  l: Line[]
  mz?: string
  bukti?: string
  mh?: string
}

export interface Muzaki {
  nama: string
  jenis: 'Individu' | 'Lembaga'
  kontak: string
  don0?: number
  set0?: number
}

export interface Mustahik {
  id: string
  nama: string
  asnaf: string
  alamat: string
  peng: number
  keb: number
  tang: number
  diter0?: number
}

export type StatusUsaha = 'Dalam pendampingan' | 'Perlu perhatian' | 'Mandiri'

export interface Pendampingan {
  d: string
  omz: number
  cat: string
  st: StatusUsaha
}

export interface Umkm {
  mh: string
  usaha: string
  jenis: string
  modal: number
  omz0: number
  tgl: string
  pd: Pendampingan[]
}

/** [no dokumen, judul, kategori, tanggal] */
export type Arsip = [string, string, string, string]

export interface LogEntry {
  t: string
  u: string
  a: string
}

export interface Config {
  nama: string
  alamat: string
  per: string
  pz: number
  pi: number
}

export interface AppData {
  j: Journal[]
  log: LogEntry[]
  cfg: Config
  mz: Muzaki[]
  mh: Mustahik[]
  um: Umkm[]
  ar: Arsip[]
  mzManual?: boolean
}

export interface UserInfo {
  email: string
  nama: string
  role: Role
}

export type Result<T = AppData> = { ok: true; data: T; log: string; note?: string } | { ok: false; error: string }
