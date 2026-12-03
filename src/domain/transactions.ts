import { accountName, accountType } from './coa'
import { balance, balancesOk, dAmil, dInfak, dZakat, mustahikName, nextJournalId } from './ledger'
import type { AppData, Journal, Line, Result } from './types'
import { rupiah } from '@/lib/format'

export type TrxKind = 'in' | 'out'

export interface TrxInput {
  kind: TrxKind
  tgl: string
  jenis: string
  via: '1101' | '1102'
  jml: number
  mz?: string
  bukti?: string
  mh?: string
  ket?: string
  dok?: string
}

export const JENIS_IN = [
  { value: '4101', label: 'Zakat' },
  { value: '4102', label: 'Infak/Sedekah' },
]
export const JENIS_OUT = [
  { value: '5101', label: 'Penyaluran zakat konsumtif' },
  { value: '5103', label: 'Penyaluran zakat modal usaha UMKM' },
  { value: '5102', label: 'Penyaluran infak/sedekah' },
  { value: '5201', label: 'Gaji amil' },
  { value: '5202', label: 'Operasional' },
  { value: '1201', label: 'Pembelian peralatan' },
]
export const NEEDS_MUSTAHIK = ['5101', '5102', '5103']
const EDITABLE_OUT = ['5101', '5103', '5102', '5201', '5202', '1201']

export const amilShare = (d: AppData, jenis: string, jml: number) => {
  const pct = jenis === '4101' ? d.cfg.pz : d.cfg.pi
  const amil = Math.round((jml * pct) / 100)
  return { pct, amil, net: jml - amil }
}

/** Baca jurnal menjadi nilai form untuk edit. Null bila bukan transaksi yang bisa diedit. */
export function toInput(e: Journal, kind: TrxKind): TrxInput | null {
  if (kind === 'in') {
    const c = e.l.find((x) => (x[0] === '1101' || x[0] === '1102') && x[1])
    const j = e.l.find((x) => x[0] === '4101' || x[0] === '4102')
    if (!c || !j) return null
    return { kind, tgl: e.d, jenis: j[0], via: c[0] as '1101' | '1102', jml: c[1], mz: e.mz, bukti: e.bukti, ket: e.ket }
  }
  const j = e.l.find((x) => x[1] && (accountType(x[0]) === 'E' || x[0] === '1201'))
  const c = e.l.find((x) => (x[0] === '1101' || x[0] === '1102') && x[2])
  if (!j || !c || !EDITABLE_OUT.includes(j[0])) return null
  return { kind, tgl: e.d, jenis: j[0], via: c[0] as '1101' | '1102', jml: j[1], mh: e.mh, ket: e.ket }
}

export const canEditJournal = (e: Journal, kind: TrxKind) => toInput(e, kind) !== null

const cleanUmkm = (d: AppData) => {
  d.um = d.um.filter((u) => u.modal > 0 || u.pd.length)
}

/** Tambah atau ubah transaksi. Semua aturan saldo dari versi awal dipertahankan. */
export function saveTransaction(src: AppData, input: TrxInput, editId?: string): Result {
  const d: AppData = structuredClone(src)
  const m = input.jml
  if (!m || m <= 0) return { ok: false, error: 'Isi jumlah lebih dari 0.' }

  let idx = -1
  if (editId) {
    idx = d.j.findIndex((e) => e.id === editId)
    if (idx < 0) return { ok: false, error: 'Transaksi tidak ditemukan.' }
    const old = d.j[idx]
    const ol = old.l.find((x) => x[0] === '5103')
    if (ol && old.mh) {
      const u = d.um.find((x) => x.mh === old.mh)
      if (u) u.modal -= ol[1]
    }
    d.j.splice(idx, 1)
  }

  const t = input.jenis
  const v = input.via
  const label = [...JENIS_IN, ...JENIS_OUT].find((x) => x.value === t)?.label ?? accountName(t)
  const id = editId ?? nextJournalId(d)
  let lines: Line[]
  const meta: Partial<Journal> = {}
  let who = ''
  let umkmCreated = false

  if (input.kind === 'in') {
    const { amil, net } = amilShare(d, t, m)
    lines = ([[v, m, 0], [t, 0, net], [t === '4101' ? '4103' : '4104', 0, amil]] as Line[]).filter((x) => x[1] || x[2])
    who = (input.mz ?? '').trim()
    meta.mz = who
    meta.bukti = (input.bukti ?? '').trim()
  } else {
    const need = NEEDS_MUSTAHIK.includes(t)
    const mh = need ? input.mh ?? '' : ''
    if (need && !mh) return { ok: false, error: 'Pilih mustahik penerima yang layak. Tambahkan dulu di menu Data Mustahik bila belum ada.' }
    const avail = { '5101': dZakat(d), '5103': dZakat(d), '5102': dInfak(d), '5201': dAmil(d), '5202': dAmil(d), '1201': dAmil(d) }[t] ?? 0
    if (m > avail) return { ok: false, error: `Saldo dana tidak cukup. Saldo tersedia ${rupiah(avail)}.` }
    if (m > balance(d, v)) return { ok: false, error: `Saldo ${accountName(v)} tidak cukup. Tersedia ${rupiah(balance(d, v))}.` }
    lines = [[t, m, 0], [v, 0, m]]
    if (mh) {
      meta.mh = mh
      who = mustahikName(d, mh)
    }
    if (t === '5103') {
      const u = d.um.find((x) => x.mh === mh)
      if (u) u.modal += m
      else {
        d.um.push({ mh, usaha: '(belum diisi)', jenis: '-', modal: m, omz0: 0, tgl: input.tgl, pd: [] })
        umkmCreated = true
      }
    }
  }

  const entry: Journal = { id, d: input.tgl, ket: (input.ket ?? '').trim() || label + (who ? ' - ' + who : ''), l: lines, ...meta }
  if (idx >= 0) d.j.splice(idx, 0, entry)
  else d.j.push(entry)

  if (input.dok !== undefined) {
    d.ar = d.ar.filter((a) => a[0] !== id)
    const dok = input.dok.trim()
    if (dok) d.ar.push([id, dok, input.kind === 'in' ? 'Penerimaan' : 'Penyaluran', input.tgl])
  }

  if (editId) {
    cleanUmkm(d)
    if (!balancesOk(d))
      return { ok: false, error: 'Perubahan ini membuat saldo dana atau kas/bank menjadi minus karena ada transaksi lain yang bergantung padanya. Sesuaikan jumlahnya atau ubah transaksi terkait dulu.' }
  }
  return {
    ok: true,
    data: d,
    log: `${editId ? 'Ubah' : 'Tambah'} ${input.kind === 'in' ? 'penerimaan' : 'penyaluran/beban'} ${label} ${rupiah(m)} (${id})`,
    note: umkmCreated && !editId ? 'Modal usaha dicatat. Lengkapi data usaha dan catatan pendampingan di menu UMKM Binaan.' : undefined,
  }
}

/** Dampak penghapusan: usaha binaan yang ikut terhapus bila ini modal terakhirnya */
export function deleteImpact(d: AppData, id: string) {
  const e = d.j.find((x) => x.id === id)
  if (!e) return null
  const ol = e.l.find((x) => x[0] === '5103')
  const last = !!ol && !!e.mh && !d.j.some((x) => x !== e && x.mh === e.mh && x.l.some((y) => y[0] === '5103'))
  const usaha = last ? d.um.find((u) => u.mh === e.mh) : undefined
  return { entry: e, usaha }
}

export function deleteTransaction(src: AppData, id: string): Result {
  const d: AppData = structuredClone(src)
  const e = d.j.find((x) => x.id === id)
  if (!e) return { ok: false, error: 'Transaksi tidak ditemukan.' }
  const ol = e.l.find((x) => x[0] === '5103')
  const last = !!ol && !!e.mh && !d.j.some((x) => x !== e && x.mh === e.mh && x.l.some((y) => y[0] === '5103'))
  if (ol && e.mh) {
    const u = d.um.find((x) => x.mh === e.mh)
    if (u) u.modal -= ol[1]
  }
  d.j.splice(d.j.indexOf(e), 1)
  d.ar = d.ar.filter((a) => a[0] !== id)
  if (last) d.um = d.um.filter((u) => u.mh !== e.mh)
  cleanUmkm(d)
  if (!balancesOk(d))
    return { ok: false, error: 'Transaksi ini tidak bisa dihapus karena saldo dana atau kas/bank akan menjadi minus (ada transaksi lain yang bergantung padanya). Hapus atau ubah transaksi terkait dulu.' }
  return { ok: true, data: d, log: `Hapus transaksi ${id} ${e.ket}` }
}
