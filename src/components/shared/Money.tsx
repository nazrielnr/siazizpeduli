import { rupiah } from '@/lib/format'

/** Angka rupiah; nol tampil sebagai strip. */
export const Money = ({ v }: { v: number }) => <>{v ? rupiah(v) : '-'}</>
