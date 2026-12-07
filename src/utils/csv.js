// Utilitas Ekspor CSV Siap Excel (Mode Aman / Anti Formula-Injection)
// Kompatibel dengan:
// 1. Skema Supabase utama (tabel sales + items jsonb: receipt_number, created_at, items, total, method, status)
// 2. Skema lokal UI (nomor, waktu, item, total, metode, status)
// 3. Skema alternatif 1-produk/baris (product_name_snapshot, unit_price_snapshot, quantity)

export const HEADER_CSV = [
  'nomor_transaksi',
  'waktu_iso',
  'nama_produk',
  'harga_satuan',
  'jumlah',
  'subtotal',
  'total_transaksi',
  'metode',
  'status',
]

const POLA_AWALAN_FORMULA = /^[ \u00A0]*[=+\-@\t\r]/
const POLA_PERLU_KUTIP_CSV = /[",\n\r]/

/**
 * Mengamankan sel teks dari CSV Formula Injection (CWE-1236).
 * Spreadsheet (Excel/LibreOffice/Sheets) dapat mengeksekusi teks berawalan
 * =, +, -, @, tab, atau carriage return sebagai rumus jika tidak diawali '.
 */
export function amankanSelFormula(nilai) {
  if (nilai === null || nilai === undefined) return ''
  const teks = String(nilai)
  return POLA_AWALAN_FORMULA.test(teks) ? `'${teks}` : teks
}

/**
 * Mengubah nilai menjadi sel CSV sesuai RFC 4180.
 * Kolom angka memakai angkaMentah=true agar Excel dapat menjumlahkan dengan SUM().
 */
export function escapeSelCsv(nilai, { angkaMentah = false } = {}) {
  if (nilai === null || nilai === undefined) return ''

  if (angkaMentah && typeof nilai === 'number' && Number.isFinite(nilai)) {
    return String(nilai)
  }

  const teksAman = amankanSelFormula(nilai)
  if (!POLA_PERLU_KUTIP_CSV.test(teksAman)) {
    return teksAman
  }

  return `"${teksAman.replace(/"/g, '""')}"`
}

function formatWaktuIso(nilaiWaktu) {
  if (nilaiWaktu === null || nilaiWaktu === undefined || nilaiWaktu === '') return ''
  const tanggal = nilaiWaktu instanceof Date ? nilaiWaktu : new Date(nilaiWaktu)
  return Number.isNaN(tanggal.getTime()) ? String(nilaiWaktu) : tanggal.toISOString()
}

function keAngka(nilai, cadangan = 0) {
  if (typeof nilai === 'number' && Number.isFinite(nilai)) return Math.round(nilai)
  if (typeof nilai === 'string' && nilai.trim() !== '') {
    const parsed = Number(nilai)
    if (Number.isFinite(parsed)) return Math.round(parsed)
  }
  return cadangan
}

/**
 * Meratakan daftar transaksi menjadi baris siap-CSV (1 baris per item produk).
 */
export function buatBarisCsvTransaksi(daftarTransaksi = []) {
  if (!Array.isArray(daftarTransaksi)) return []

  const baris = []
  for (const trx of daftarTransaksi) {
    if (!trx || typeof trx !== 'object') continue

    const nomor = trx.receipt_number ?? trx.nomor ?? trx.id ?? ''
    const waktuIso = formatWaktuIso(trx.created_at ?? trx.waktu)
    const metode = trx.method ?? trx.metode ?? 'tunai'
    const status = trx.status ?? 'selesai'

    const daftarItem = Array.isArray(trx.items)
      ? trx.items
      : Array.isArray(trx.item)
        ? trx.item
        : null

    if (daftarItem) {
      const totalTransaksi = keAngka(trx.total, 0)
      for (const item of daftarItem) {
        if (!item || typeof item !== 'object') continue
        const namaProduk = item.nama ?? item.name ?? item.product_name_snapshot ?? ''
        const hargaSatuan = keAngka(item.harga ?? item.price ?? item.unit_price_snapshot, 0)
        const jumlah = keAngka(item.jumlah ?? item.qty ?? item.quantity, 0)
        const subtotal = keAngka(item.subtotal, hargaSatuan * jumlah)

        baris.push({
          nomor_transaksi: String(nomor),
          waktu_iso: waktuIso,
          nama_produk: String(namaProduk),
          harga_satuan: hargaSatuan,
          jumlah,
          subtotal,
          total_transaksi: totalTransaksi,
          metode: String(metode),
          status: String(status),
        })
      }
      continue
    }

    // Fallback untuk skema 1 produk per baris (schema-2-tabel-sederhana.sql)
    if (trx.product_name_snapshot !== undefined || trx.unit_price_snapshot !== undefined) {
      const hargaSatuan = keAngka(trx.unit_price_snapshot, 0)
      const jumlah = keAngka(trx.quantity, 0)
      const subtotal = keAngka(trx.line_total, hargaSatuan * jumlah)
      baris.push({
        nomor_transaksi: String(nomor),
        waktu_iso: waktuIso,
        nama_produk: String(trx.product_name_snapshot ?? ''),
        harga_satuan: hargaSatuan,
        jumlah,
        subtotal,
        total_transaksi: keAngka(trx.total, subtotal),
        metode: String(metode),
        status: String(status),
      })
    }
  }

  return baris
}

/**
 * Menghasilkan string CSV lengkap dengan UTF-8 BOM (\uFEFF) dan CRLF (\r\n)
 * agar kompatibel saat diimpor di Excel Windows/macOS via Data -> From Text/CSV.
 */
export function eksporTransaksiCsv(daftarTransaksi = []) {
  const barisData = buatBarisCsvTransaksi(daftarTransaksi)
  const barisCsv = [
    HEADER_CSV.join(','),
    ...barisData.map((b) =>
      [
        escapeSelCsv(b.nomor_transaksi),
        escapeSelCsv(b.waktu_iso),
        escapeSelCsv(b.nama_produk),
        escapeSelCsv(b.harga_satuan, { angkaMentah: true }),
        escapeSelCsv(b.jumlah, { angkaMentah: true }),
        escapeSelCsv(b.subtotal, { angkaMentah: true }),
        escapeSelCsv(b.total_transaksi, { angkaMentah: true }),
        escapeSelCsv(b.metode),
        escapeSelCsv(b.status),
      ].join(','),
    ),
  ]

  return `\uFEFF${barisCsv.join('\r\n')}`
}

function namaFileDefault(tanggal = new Date()) {
  const y = tanggal.getFullYear()
  const m = String(tanggal.getMonth() + 1).padStart(2, '0')
  const d = String(tanggal.getDate()).padStart(2, '0')
  return `kasir-mini-riwayat-${y}${m}${d}.csv`
}

/**
 * Memicu unduhan file CSV di browser.
 */
export function unduhCsvTransaksi(daftarTransaksi, namaFile = namaFileDefault()) {
  if (typeof document === 'undefined' || typeof Blob === 'undefined') {
    throw new Error('unduhCsvTransaksi hanya dapat dijalankan di browser.')
  }

  const isiCsv = eksporTransaksiCsv(daftarTransaksi)
  const blob = new Blob([isiCsv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const tautan = document.createElement('a')
  tautan.href = url
  tautan.setAttribute('download', namaFile)
  document.body.appendChild(tautan)
  tautan.click()
  document.body.removeChild(tautan)
  URL.revokeObjectURL(url)
  return isiCsv
}
