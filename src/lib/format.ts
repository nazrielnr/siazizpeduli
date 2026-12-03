export const rupiah = (n: number) => (n < 0 ? '-' : '') + 'Rp ' + Math.abs(Math.round(n)).toLocaleString('id-ID')

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
/** 2026-09-03 -> 3 Sep 2026 */
export const tanggal = (iso: string) => {
  const [y, m, d] = iso.split('-')
  return y && m && d ? `${+d} ${BULAN[+m - 1]} ${y}` : iso
}
export const todayISO = () => new Date().toISOString().slice(0, 10)
export const initials = (s: string) =>
  s.split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map((x) => x[0]?.toUpperCase()).join('') || '?'
