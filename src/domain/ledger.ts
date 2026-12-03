import { COA, accountType, isDebitNormal } from './coa'
import type { AccountType, AppData, Journal, Mustahik, Umkm } from './types'

export const isOpening = (e: Journal) => e.l.some((x) => accountType(x[0]) === 'D')

export const net = (d: AppData, code: string) =>
  d.j.reduce((s, e) => s + e.l.reduce((t, x) => t + (x[0] === code ? x[1] - x[2] : 0), 0), 0)

export const balance = (d: AppData, code: string) => {
  const n = net(d, code)
  return isDebitNormal(accountType(code)) ? n : -n
}

export const sumType = (d: AppData, t: AccountType) =>
  COA.filter((a) => a[2] === t).reduce((s, a) => s + balance(d, a[0]), 0)

/** Saldo akhir tiap dana (PSAK 109): saldo awal + penerimaan neto - penyaluran/beban */
export const dZakat = (d: AppData) => balance(d, '3101') + balance(d, '4101') - balance(d, '5101') - balance(d, '5103')
export const dInfak = (d: AppData) => balance(d, '3102') + balance(d, '4102') - balance(d, '5102')
export const dAmil = (d: AppData) =>
  balance(d, '3103') + balance(d, '4103') + balance(d, '4104') - balance(d, '5201') - balance(d, '5202') - balance(d, '5203')
export const surplus = (d: AppData) => sumType(d, 'R') - sumType(d, 'E')
export const totalPenyaluran = (d: AppData) => balance(d, '5101') + balance(d, '5102') + balance(d, '5103')

export const balancesOk = (d: AppData) =>
  [dZakat(d), dInfak(d), dAmil(d), balance(d, '1101'), balance(d, '1102')].every((v) => v >= -0.5)

export const cashFlow = (d: AppData) => {
  let a = 0, o = 0, i = 0, b = 0
  d.j.forEach((e) => {
    const x = e.l.reduce((s, l) => s + (l[0] === '1101' || l[0] === '1102' ? l[1] - l[2] : 0), 0)
    if (!x) return
    if (isOpening(e)) b += x
    else if (e.l.some((l) => accountType(l[0]) === 'R')) a += x
    else if (e.l.some((l) => accountType(l[0]) === 'E')) o += x
    else i += x
  })
  return { a, o, i, b }
}

export const mustahikName = (d: AppData, id?: string) => d.mh.find((m) => m.id === id)?.nama ?? '-'
export const isEligible = (m: Mustahik) => m.peng < m.keb
export const usahaStatus = (u: Umkm) => (u.pd.length ? u.pd[u.pd.length - 1].st : 'Baru disalurkan')
export const usahaOmzet = (u: Umkm) => (u.pd.length ? u.pd[u.pd.length - 1].omz : u.omz0)

const norm = (x: unknown) => String(x ?? '').trim().toLowerCase()
export const muzakiSetoran = (d: AppData, nama: string) => d.j.filter((e) => e.mz && norm(e.mz) === norm(nama)).length

export const mustahikDiterima = (d: AppData, m: Mustahik) =>
  (m.diter0 ?? 0) +
  d.j.filter((e) => e.mh === m.id).reduce((s, e) => s + e.l.reduce((t, x) => t + (accountType(x[0]) === 'E' ? x[1] : 0), 0), 0)

export const nextJournalId = (d: AppData) =>
  'JU-' + String(Math.max(0, ...d.j.map((e) => +e.id.slice(3) || 0)) + 1).padStart(3, '0')

/** Transaksi harian untuk grafik: penerimaan (kredit akun R) dan penyaluran/beban (debit akun E) */
export const dailySeries = (d: AppData) => {
  const m: Record<string, { in: number; out: number }> = {}
  d.j.filter((e) => !isOpening(e)).forEach((e) => {
    const a = (m[e.d] ??= { in: 0, out: 0 })
    e.l.forEach((x) => {
      if (accountType(x[0]) === 'R') a.in += x[2]
      if (accountType(x[0]) === 'E') a.out += x[1]
    })
  })
  return Object.keys(m).sort().map((k) => ({ tanggal: k.slice(8) + '/' + k.slice(5, 7), penerimaan: m[k].in, penyaluran: m[k].out }))
}
