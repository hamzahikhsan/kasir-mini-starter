// Cek otomatis skenario uji dari PRD. Jalankan: npm test
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatRupiah, formatWaktu } from './rupiah.js'
import {
  bacaUangBulat,
  buatNomorTransaksi,
  buatPayloadTransaksi,
  hitungKembalian,
  hitungStokBaru,
  hitungTotal,
  ringkasanHarian,
  sinkronkanKeranjang,
} from './transaksi.js'

const keranjangU1 = [
  { produkId: 'a', nama: 'Indomie Goreng', harga: 3500, jumlah: 2 },
  { produkId: 'b', nama: 'Es Teh Manis', harga: 4000, jumlah: 1 },
]

test('U-1: 2 × Rp 3.500 + 1 × Rp 4.000 = Rp 11.000', () => {
  assert.equal(hitungTotal(keranjangU1), 11000)
})

test('U-2: bayar 10.000 untuk total 11.000 → kurang Rp 1.000', () => {
  assert.equal(hitungKembalian(11000, 10000), -1000)
})

test('U-3: bayar 15.000 untuk total 11.000 → kembalian Rp 4.000', () => {
  assert.equal(hitungKembalian(11000, 15000), 4000)
})

test('keranjang kosong → total 0', () => {
  assert.equal(hitungTotal([]), 0)
})

test('U-6: input uang hanya menerima bilangan bulat', () => {
  assert.equal(bacaUangBulat('15000'), 15000)
  assert.equal(bacaUangBulat(' 20000 '), 20000)
  assert.equal(bacaUangBulat('5000.5'), null)
  assert.equal(bacaUangBulat('-5000'), null)
  assert.equal(bacaUangBulat(''), null)
  assert.equal(bacaUangBulat('abc'), null)
})

test('nomor transaksi urut per hari dan mulai lagi besoknya', () => {
  const hari1 = new Date(2026, 11, 26, 19, 0)
  const hari2 = new Date(2026, 11, 27, 19, 0)
  assert.equal(buatNomorTransaksi([], hari1), 'TRX-20261226-001')
  const ada = [{ receipt_number: 'TRX-20261226-001' }, { receipt_number: 'TRX-20261226-002' }]
  assert.equal(buatNomorTransaksi(ada, hari1), 'TRX-20261226-003')
  assert.equal(buatNomorTransaksi(ada, hari2), 'TRX-20261227-001')
})

test('U-5: payload transaksi menyalin nama & harga (snapshot)', () => {
  const keranjang = keranjangU1.map((i) => ({ ...i }))
  const payload = buatPayloadTransaksi({ keranjang, bayar: 15000, daftarTrx: [], waktu: new Date(2026, 11, 26) })
  keranjang[0].harga = 9999
  keranjang[0].nama = 'Diubah'
  assert.equal(payload.items[0].harga, 3500)
  assert.equal(payload.items[0].nama, 'Indomie Goreng')
  assert.equal(payload.items[0].subtotal, 7000)
  assert.equal(payload.total, 11000)
  assert.equal(payload.paid, 15000)
  assert.equal(payload.change, 4000)
  assert.equal(payload.receipt_number, 'TRX-20261226-001')
})

test('keranjang ikut produk terbaru (anti keranjang basi)', () => {
  const produk = [
    { id: 'a', name: 'Indomie Goreng Jumbo', price: 4000, stock: null, is_active: true },
    { id: 'b', name: 'Es Teh Manis', price: 4000, stock: null, is_active: false },
  ]
  const hasil = sinkronkanKeranjang(keranjangU1, produk)
  assert.equal(hasil.length, 1, 'produk nonaktif keluar dari keranjang')
  assert.equal(hasil[0].nama, 'Indomie Goreng Jumbo')
  assert.equal(hasil[0].harga, 4000)
  assert.deepEqual(sinkronkanKeranjang(keranjangU1, []), [], 'produk hilang keluar dari keranjang')
})

test('keranjang dipangkas sesuai stok', () => {
  const produk = [
    { id: 'a', name: 'Indomie Goreng', price: 3500, stock: 1, is_active: true },
    { id: 'b', name: 'Es Teh Manis', price: 4000, stock: 0, is_active: true },
  ]
  const hasil = sinkronkanKeranjang(keranjangU1, produk)
  assert.deepEqual(hasil.map((i) => [i.produkId, i.jumlah]), [['a', 1]])
})

test('formatRupiah memakai titik ribuan', () => {
  assert.equal(formatRupiah(12500), 'Rp 12.500')
  assert.equal(formatRupiah(0), 'Rp 0')
  assert.equal(formatRupiah(-2000), '-Rp 2.000')
})

test('formatWaktu aman untuk tanggal rusak', () => {
  assert.equal(formatWaktu('bukan-tanggal'), '—')
  assert.match(formatWaktu(new Date(2026, 11, 27, 19, 45).toISOString()), /^27 Des 2026, 19\.45$/)
})

test('B-5: ringkasan hari ini tidak menghitung transaksi dibatalkan atau hari lain', () => {
  const hariIni = new Date(2026, 11, 26, 20, 0)
  const trx = [
    { status: 'selesai', created_at: new Date(2026, 11, 26, 19, 0).toISOString(), total: 11000, items: [{ nama: 'Indomie Goreng', jumlah: 2 }, { nama: 'Es Teh Manis', jumlah: 1 }] },
    { status: 'selesai', created_at: new Date(2026, 11, 26, 19, 30).toISOString(), total: 8000, items: [{ nama: 'Es Teh Manis', jumlah: 2 }] },
    { status: 'dibatalkan', created_at: new Date(2026, 11, 26, 19, 40).toISOString(), total: 4000, items: [{ nama: 'Es Teh Manis', jumlah: 1 }] },
    { status: 'selesai', created_at: new Date(2026, 11, 25, 19, 0).toISOString(), total: 3500, items: [{ nama: 'Indomie Goreng', jumlah: 1 }] },
  ]
  assert.deepEqual(ringkasanHarian(trx, hariIni), {
    jumlahTransaksi: 2,
    totalPenjualan: 19000,
    terlaris: { nama: 'Es Teh Manis', jumlah: 3 },
  })
})

test('B-1: stok berkurang, stok null tidak dihitung, tidak pernah minus', () => {
  const produk = [
    { id: 'a', stock: 5 },
    { id: 'b', stock: null },
    { id: 'c', stock: 1 },
  ]
  const keranjang = [
    { produkId: 'a', jumlah: 2 },
    { produkId: 'b', jumlah: 3 },
    { produkId: 'c', jumlah: 4 },
  ]
  assert.deepEqual(hitungStokBaru(produk, keranjang), [
    { id: 'a', stock: 3 },
    { id: 'c', stock: 0 },
  ])
})
