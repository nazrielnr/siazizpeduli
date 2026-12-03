import type { AppData } from './types'

const ENT: Record<string, string> = { '&lt;': '<', '&gt;': '>', '&amp;': '&', '&quot;': '"' }
const dec = (s: string) => s.replace(/&(lt|gt|amp|quot);/g, (m) => ENT[m])

/** Data lama menyimpan teks dalam bentuk HTML-escaped. React sudah meng-escape sendiri, jadi dikembalikan ke teks biasa. */
function unescapeDeep<T>(v: T): T {
  if (typeof v === 'string') return dec(v) as T
  if (Array.isArray(v)) return v.map(unescapeDeep) as T
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, unescapeDeep(x)])) as T
  return v
}

/** Normalisasi data yang dimuat dari server: dekode teks dan migrasi total donasi muzaki sekali jalan. */
export function normalize(raw: AppData): AppData {
  const d = unescapeDeep(raw)
  d.log ??= []
  d.ar ??= []
  d.um ??= []
  if (!d.mzManual) {
    d.mz.forEach((m) => {
      const es = d.j.filter((e) => e.mz && e.mz.trim().toLowerCase() === m.nama.trim().toLowerCase())
      const cash = es.reduce((s, e) => s + e.l.reduce((t, x) => t + (x[0] === '1101' || x[0] === '1102' ? x[1] : 0), 0), 0)
      m.don0 = (m.don0 ?? 0) + cash
      m.set0 = (m.set0 ?? 0) + es.length
    })
    d.mzManual = true
  }
  return d
}
