// Uji otomatis utilitas ekspor CSV Excel-safe (node:test bawaan Node.js).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  HEADER_CSV,
  amankanSelFormula,
  buatBarisCsvTransaksi,
  eksporTransaksiCsv,
  escapeSelCsv,
} from './csv.js'

const EXPECTED_HEADER =
  'nomor_transaksi,waktu_iso,nama_produk,harga_satuan,jumlah,subtotal,total_transaksi,metode,status'

test('header CSV tetap dan diawali UTF-8 BOM', () => {
  const csv = eksporTransaksiCsv([])
  assert.equal(csv.startsWith('\uFEFF'), true)
  assert.equal(csv.slice(1), EXPECTED_HEADER)
  assert.equal(HEADER_CSV.join(','), EXPECTED_HEADER)
})

test('ekspor multi-item format Supabase menghasilkan 1 baris per item dengan angka mentah dan ISO 8601', () => {
  const transaksi = [
    {
      id: '11111111-1111-4111-8111-111111111111',
      receipt_number: 'TRX-20261227-001',
      created_at: '2026-12-27T12:45:10+07:00',
      items: [
        { produkId: 'p1', nama: 'Indomie Goreng', harga: 3500, jumlah: 2, subtotal: 7000 },
        { produkId: 'p2', nama: 'Es Teh Manis', harga: 4000, jumlah: 1, subtotal: 4000 },
      ],
      total: 11000,
      paid: 15000,
      change: 4000,
      method: 'tunai',
      status: 'selesai',
    },
  ]

  const csv = eksporTransaksiCsv(transaksi)
  const lines = csv.slice(1).split('\r\n')
  assert.equal(lines.length, 3)
  assert.equal(lines[0], EXPECTED_HEADER)
  assert.equal(
    lines[1],
    'TRX-20261227-001,2026-12-27T05:45:10.000Z,Indomie Goreng,3500,2,7000,11000,tunai,selesai',
  )
  assert.equal(
    lines[2],
    'TRX-20261227-001,2026-12-27T05:45:10.000Z,Es Teh Manis,4000,1,4000,11000,tunai,selesai',
  )
})

test('mendukung format objek lokal UI dan format 2-tabel sederhana 1-produk/baris', () => {
  const transaksi = [
    {
      nomor: 'TRX-20261227-002',
      waktu: '2026-12-27T13:00:00.000Z',
      item: [{ nama: 'Nasi Ayam', harga: 12000, jumlah: 1, subtotal: 12000 }],
      total: 12000,
      metode: 'qris',
      status: 'dibatalkan',
    },
    {
      id: 'sale-3',
      created_at: '2026-12-27T13:10:00.000Z',
      product_name_snapshot: 'Air Mineral',
      unit_price_snapshot: 3000,
      quantity: 3,
    },
  ]

  const baris = buatBarisCsvTransaksi(transaksi)
  assert.equal(baris.length, 2)
  assert.deepEqual(baris[0], {
    nomor_transaksi: 'TRX-20261227-002',
    waktu_iso: '2026-12-27T13:00:00.000Z',
    nama_produk: 'Nasi Ayam',
    harga_satuan: 12000,
    jumlah: 1,
    subtotal: 12000,
    total_transaksi: 12000,
    metode: 'qris',
    status: 'dibatalkan',
  })
  assert.deepEqual(baris[1], {
    nomor_transaksi: 'sale-3',
    waktu_iso: '2026-12-27T13:10:00.000Z',
    nama_produk: 'Air Mineral',
    harga_satuan: 3000,
    jumlah: 3,
    subtotal: 9000,
    total_transaksi: 9000,
    metode: 'tunai',
    status: 'selesai',
  })
})

test('RFC 4180 quoting: koma, tanda kutip ganda, dan newline di-escape benar', () => {
  assert.equal(escapeSelCsv('Kopi Susu, Dingin'), '"Kopi Susu, Dingin"')
  assert.equal(escapeSelCsv('Es "Sultan" Special'), '"Es ""Sultan"" Special"')
  assert.equal(escapeSelCsv('Roti\nBakar'), '"Roti\nBakar"')
  assert.equal(escapeSelCsv('🍜 Indomie Goreng'), '🍜 Indomie Goreng')
})

test('formula-injection guard: awalan =, +, -, @, tab, CR, dan spasi depan diamankan tanda petik tunggal', () => {
  const berbahaya = [
    ['=PROMO10', "'=PROMO10"],
    ['+628123456', "'+628123456"],
    ['-diskon', "'-diskon"],
    ['@admin', "'@admin"],
    ['\tcmd', "'\tcmd"],
    ['\rcmd', "'\rcmd"],
    ['  =SUM(1,1)', "'  =SUM(1,1)"],
  ]

  for (const [input, expected] of berbahaya) {
    assert.equal(amankanSelFormula(input), expected)
  }

  // Kombinasi formula + koma harus diamankan tanda ' DAN dibungkus tanda kutip RFC 4180
  assert.equal(escapeSelCsv('=SUM(A1,B1)'), `"'=SUM(A1,B1)"`)
  // Kombinasi CR + teks dibungkus kutip setelah diberi prefiks '
  assert.equal(escapeSelCsv('\r=1+1'), `"'\r=1+1"`)
  // Angka mentah negatif tidak diberi prefiks '
  assert.equal(escapeSelCsv(-5000, { angkaMentah: true }), '-5000')
})

test('ekspor lengkap dataset uji berkoma dan formula-injection tetap aman satu file', () => {
  const transaksiUji = [
    {
      receipt_number: 'TRX-20261227-099',
      created_at: '2026-12-27T14:00:00.000Z',
      items: [
        { nama: 'Kopi Susu, Dingin', harga: 16000, jumlah: 1, subtotal: 16000 },
        { nama: '=PROMO10', harga: 10000, jumlah: 1, subtotal: 10000 },
      ],
      total: 26000,
      method: 'tunai',
      status: 'selesai',
    },
  ]

  const lines = eksporTransaksiCsv(transaksiUji).slice(1).split('\r\n')
  assert.equal(
    lines[1],
    'TRX-20261227-099,2026-12-27T14:00:00.000Z,"Kopi Susu, Dingin",16000,1,16000,26000,tunai,selesai',
  )
  assert.equal(
    lines[2],
    "TRX-20261227-099,2026-12-27T14:00:00.000Z,'=PROMO10,10000,1,10000,26000,tunai,selesai",
  )
})
