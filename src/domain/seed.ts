import type { AppData, Journal, Line } from './types'

const J = (d: string, ket: string, meta: Partial<Journal>, ...l: Line[]): Journal => ({ id: '', d, ket, l, ...meta })

/** Data contoh awal, dipakai bila database masih kosong */
export function seed(): AppData {
  const j = [
    J('2026-09-01', 'Saldo awal dana dan kas', {}, ['1101', 5e6, 0], ['1102', 45e6, 0], ['3101', 0, 30e6], ['3102', 0, 14e6], ['3103', 0, 6e6]),
    J('2026-09-03', 'Penerimaan zakat mal dari H. Ahmad Fauzi', { mz: 'H. Ahmad Fauzi', bukti: 'BSZ-001' }, ['1102', 30e6, 0], ['4101', 0, 26.25e6], ['4103', 0, 3.75e6]),
    J('2026-09-05', 'Penerimaan infak dari Ibu Nur Hidayah', { mz: 'Ibu Nur Hidayah', bukti: 'BSI-001' }, ['1101', 8e6, 0], ['4102', 0, 7.2e6], ['4104', 0, 8e5]),
    J('2026-09-08', 'Penerimaan zakat mal dari Hj. Siti Aminah', { mz: 'Hj. Siti Aminah', bukti: 'BSZ-002' }, ['1102', 20e6, 0], ['4101', 0, 17.5e6], ['4103', 0, 2.5e6]),
    J('2026-09-10', 'Pembelian peralatan kantor', {}, ['1201', 6e6, 0], ['1101', 0, 6e6]),
    J('2026-09-12', 'Penyaluran zakat konsumtif - Pak Sarmin', { mh: 'MH-002' }, ['5101', 3e6, 0], ['1102', 0, 3e6]),
    J('2026-09-15', 'Modal usaha UMKM - Bu Ratminah', { mh: 'MH-003' }, ['5103', 5e6, 0], ['1102', 0, 5e6]),
    J('2026-09-16', 'Modal usaha UMKM - Pak Joko Purnomo', { mh: 'MH-004' }, ['5103', 6e6, 0], ['1102', 0, 6e6]),
    J('2026-09-18', 'Penyaluran infak program pendidikan - Bu Sumiati', { mh: 'MH-001' }, ['5102', 2e6, 0], ['1101', 0, 2e6]),
    J('2026-09-20', 'Pembayaran gaji amil', {}, ['5201', 4.5e6, 0], ['1102', 0, 4.5e6]),
    J('2026-09-22', 'Beban listrik, air, dan ATK', {}, ['5202', 1.2e6, 0], ['1101', 0, 1.2e6]),
    J('2026-09-25', 'Penerimaan zakat perusahaan dari CV Berkah Kudus', { mz: 'CV Berkah Kudus', bukti: 'BSZ-003' }, ['1102', 10e6, 0], ['4101', 0, 8.75e6], ['4103', 0, 1.25e6]),
    J('2026-09-30', 'Penyusutan peralatan September', {}, ['5203', 1e5, 0], ['1202', 0, 1e5]),
  ]
  j.forEach((e, i) => (e.id = 'JU-' + String(i + 1).padStart(3, '0')))
  return {
    j,
    log: [{ t: '01/09/2026 08.00', u: 'admin@lazis-kudus.id', a: 'Data awal dimuat' }],
    cfg: { nama: 'CENTER LAZIS-KUDUS', alamat: 'Kudus, Jawa Tengah', per: '1 – 30 September 2026', pz: 12.5, pi: 10 },
    mz: [
      { nama: 'H. Ahmad Fauzi', jenis: 'Individu', kontak: '0812-0000-0001' },
      { nama: 'Hj. Siti Aminah', jenis: 'Individu', kontak: '0813-0000-0002' },
      { nama: 'Ibu Nur Hidayah', jenis: 'Individu', kontak: '0821-0000-0004' },
      { nama: 'CV Berkah Kudus', jenis: 'Lembaga', kontak: '0291-000005' },
    ],
    mh: [
      { id: 'MH-001', nama: 'Bu Sumiati', asnaf: 'Miskin', alamat: 'Gondosari, Kudus', peng: 8e5, keb: 2.5e6, tang: 3 },
      { id: 'MH-002', nama: 'Pak Sarmin', asnaf: 'Fakir', alamat: 'Kaliwungu, Kudus', peng: 5e5, keb: 2.2e6, tang: 2 },
      { id: 'MH-003', nama: 'Bu Ratminah', asnaf: 'Miskin', alamat: 'Jati, Kudus', peng: 1.2e6, keb: 2.4e6, tang: 3 },
      { id: 'MH-004', nama: 'Pak Joko Purnomo', asnaf: 'Miskin', alamat: 'Mejobo, Kudus', peng: 1.5e6, keb: 2.6e6, tang: 4 },
      { id: 'MH-005', nama: 'Pak Hartono', asnaf: 'Gharimin', alamat: 'Bae, Kudus', peng: 4e6, keb: 2.5e6, tang: 2 },
    ],
    um: [
      { mh: 'MH-003', usaha: 'Warung sembako', jenis: 'Perdagangan', modal: 5e6, omz0: 1.5e6, tgl: '2026-09-15', pd: [{ d: '2026-10-15', omz: 2.2e6, cat: 'Stok barang bertambah, mulai mencatat penjualan harian.', st: 'Dalam pendampingan' }] },
      { mh: 'MH-004', usaha: 'Jahit pakaian', jenis: 'Jasa', modal: 6e6, omz0: 1.8e6, tgl: '2026-09-16', pd: [{ d: '2026-10-16', omz: 3.2e6, cat: 'Pesanan rutin dari konveksi, penghasilan sudah di atas kebutuhan dasar.', st: 'Mandiri' }] },
    ],
    ar: [
      ['AR-001', 'Bukti setor zakat mal H. Ahmad Fauzi', 'Penerimaan', '2026-09-03'],
      ['AR-002', 'Kuitansi penyaluran zakat Pak Sarmin', 'Penyaluran', '2026-09-12'],
      ['AR-003', 'Berita acara modal usaha Bu Ratminah', 'Penyaluran', '2026-09-15'],
    ],
  }
}
