import type { AccountType } from './types'

/** Bagan akun. A aset, L liabilitas, D saldo dana, R penerimaan, E penyaluran dan beban */
export const COA: [code: string, name: string, type: AccountType][] = [
  ['1101', 'Kas', 'A'],
  ['1102', 'Bank', 'A'],
  ['1201', 'Peralatan Kantor', 'A'],
  ['1202', 'Akumulasi Penyusutan Peralatan', 'A'],
  ['2101', 'Utang Usaha', 'L'],
  ['3101', 'Dana Zakat', 'D'],
  ['3102', 'Dana Infak/Sedekah', 'D'],
  ['3103', 'Dana Amil', 'D'],
  ['4101', 'Penerimaan Zakat', 'R'],
  ['4102', 'Penerimaan Infak/Sedekah', 'R'],
  ['4103', 'Bagian Amil atas Zakat', 'R'],
  ['4104', 'Bagian Amil atas Infak/Sedekah', 'R'],
  ['5101', 'Penyaluran Zakat Konsumtif', 'E'],
  ['5102', 'Penyaluran Infak/Sedekah', 'E'],
  ['5103', 'Penyaluran Zakat Produktif (Modal Usaha UMKM)', 'E'],
  ['5201', 'Beban Gaji Amil', 'E'],
  ['5202', 'Beban Operasional', 'E'],
  ['5203', 'Beban Penyusutan', 'E'],
]

export const TYPE_LABEL: Record<AccountType, string> = {
  A: 'Aset',
  L: 'Liabilitas',
  D: 'Saldo Dana',
  R: 'Penerimaan',
  E: 'Penyaluran dan Beban',
}

export const ASNAF = ['Fakir', 'Miskin', 'Amil', 'Muallaf', 'Riqab', 'Gharimin', 'Fisabilillah', 'Ibnu sabil']

export const accountType = (code: string): AccountType => COA.find((a) => a[0] === code)![2]
export const accountName = (code: string): string => COA.find((a) => a[0] === code)?.[1] ?? code
/** Saldo normal debit: aset dan beban */
export const isDebitNormal = (t: AccountType) => t === 'A' || t === 'E'
