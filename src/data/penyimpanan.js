// 🔒 PINTU DATA SATU-SATUNYA — JANGAN DIUBAH SAAT KELAS.
// Halaman & komponen React HANYA memanggil fungsi dari file ini.
// Jangan memanggil supabase.from(...) atau localStorage langsung di tempat lain.
// Semua fungsi data bersifat async (mengembalikan Promise) karena datanya lewat internet.

import { pastikanSupabaseSiap, statusKonfigurasiSupabase } from '../lib/supabaseClient.js'

// Dipakai GerbangMasuk untuk memberi pesan ramah kalau .env.local belum diisi.
export const statusKoneksi = statusKonfigurasiSupabase

const KOLOM_PRODUCTS = 'id, user_id, name, price, category, emoji, stock, is_active, created_at'
const KOLOM_SALES =
  'id, user_id, receipt_number, items, total, paid, change, method, status, created_at'

const METODE_SAH = new Set(['tunai', 'qris', 'transfer'])
const STATUS_TRANSAKSI_SAH = new Set(['selesai', 'dibatalkan'])

function buatErrorRamah(pesan, kode = 'VALIDATION_ERROR', penyebab = null) {
  const err = new Error(pesan)
  err.code = kode
  if (penyebab) err.cause = penyebab
  return err
}

function terjemahkanErrorSupabase(error, konteks = 'memproses data') {
  if (!error) return buatErrorRamah(`Gagal ${konteks}. Coba lagi beberapa saat.`)

  const kode = String(error.code || '')
  const pesanMentah = String(error.message || '')
  const pesanKecil = pesanMentah.toLowerCase()

  if (kode === '42501') {
    if (konteks === 'mengubah status transaksi') {
      return buatErrorRamah(
        'Izin ubah status transaksi ditolak database (42501). Di jalur inti, tabel sales bersifat catat-saja; aktifkan GRANT UPDATE (status) di bagian opsional supabase/schema.sql bila memakai fitur pembatalan B-8.',
        kode,
        error,
      )
    }
    return buatErrorRamah(
      'Akses ke database ditolak (error 42501). Pastikan kamu sudah login, skema supabase/schema.sql (GRANT + RLS) sudah dijalankan, dan aplikasi tidak mengirim user_id milik akun lain.',
      kode,
      error,
    )
  }

  if (kode === '23505') {
    return buatErrorRamah(
      'Nomor struk transaksi sudah pernah dipakai pada akun ini (duplikat). Coba buat nomor struk baru lalu simpan lagi.',
      kode,
      error,
    )
  }

  if (kode === '23514') {
    return buatErrorRamah(
      'Data ditolak aturan database: pastikan nama terisi, harga/total bilangan bulat positif, uang bayar minimal sama dengan total, dan daftar belanja tidak kosong.',
      kode,
      error,
    )
  }

  if (kode === '22P02') {
    return buatErrorRamah(
      'Format ID atau angka tidak sesuai. Pastikan nominal uang dan stok berupa bilangan bulat tanpa desimal.',
      kode,
      error,
    )
  }

  if (kode === 'PGRST116') {
    return buatErrorRamah(
      'Data tidak ditemukan atau bukan milik akun yang sedang login.',
      kode,
      error,
    )
  }

  if (
    error.status === 401 ||
    pesanKecil.includes('jwt') ||
    pesanKecil.includes('session') ||
    pesanKecil.includes('not authenticated')
  ) {
    return buatErrorRamah(
      'Sesi login sudah berakhir atau kamu belum masuk. Silakan login ulang lalu coba lagi.',
      kode || 'AUTH_REQUIRED',
      error,
    )
  }

  if (
    pesanKecil.includes('failed to fetch') ||
    pesanKecil.includes('network') ||
    pesanKecil.includes('fetch failed')
  ) {
    return buatErrorRamah(
      'Gagal terhubung ke server Supabase. Periksa koneksi internet dan VITE_SUPABASE_URL, lalu klik Coba Lagi.',
      kode || 'NETWORK_ERROR',
      error,
    )
  }

  return buatErrorRamah(`Gagal ${konteks}: ${pesanMentah || 'kesalahan tidak diketahui.'}`, kode, error)
}

function validasiTeksWajib(nilai, label) {
  if (typeof nilai !== 'string' || nilai.trim().length === 0) {
    throw buatErrorRamah(`${label} belum diisi.`)
  }
  return nilai.trim()
}

function validasiStokOpsional(nilai) {
  if (nilai === null || nilai === undefined || nilai === '') return null
  if (!Number.isInteger(nilai) || nilai < 0) {
    throw buatErrorRamah('Stok harus bilangan bulat 0 atau lebih, atau dikosongkan.')
  }
  return nilai
}

function siapkanPayloadProduk(input, { wajibNamaHarga }) {
  if (!input || typeof input !== 'object') {
    throw buatErrorRamah('Data produk harus berupa objek.')
  }

  const payload = {}

  const adaNama = input.name !== undefined || input.nama !== undefined
  if (wajibNamaHarga || adaNama) {
    payload.name = validasiTeksWajib(input.name ?? input.nama, 'Nama produk')
  }

  const adaHarga = input.price !== undefined || input.harga !== undefined
  if (wajibNamaHarga || adaHarga) {
    const harga = input.price ?? input.harga
    if (!Number.isInteger(harga) || harga <= 0) {
      throw buatErrorRamah('Harga produk harus bilangan bulat rupiah lebih dari 0 (contoh: 3500).')
    }
    payload.price = harga
  }

  const adaKategori = input.category !== undefined || input.kategori !== undefined
  if (wajibNamaHarga || adaKategori) {
    const mentah = input.category ?? input.kategori
    if (mentah === undefined || mentah === null || String(mentah).trim() === '') {
      payload.category = 'Lainnya'
    } else {
      payload.category = String(mentah).trim()
    }
  }

  if (wajibNamaHarga || input.emoji !== undefined) {
    const emoji = typeof input.emoji === 'string' && input.emoji.trim() ? input.emoji.trim() : '📦'
    payload.emoji = emoji
  }

  const adaStok = input.stock !== undefined || input.stok !== undefined
  if (wajibNamaHarga || adaStok) {
    payload.stock = validasiStokOpsional(input.stock ?? input.stok)
  }

  if (input.is_active !== undefined) {
    if (typeof input.is_active !== 'boolean') {
      throw buatErrorRamah('Status aktif produk (is_active) harus bernilai true atau false.')
    }
    payload.is_active = input.is_active
  } else if (wajibNamaHarga) {
    payload.is_active = true
  }

  return payload
}

function normalisasiItemTransaksi(daftarItem) {
  if (!Array.isArray(daftarItem) || daftarItem.length === 0) {
    throw buatErrorRamah('Keranjang belanja masih kosong. Pilih minimal 1 produk sebelum menyimpan.')
  }

  return daftarItem.map((item, indeks) => {
    if (!item || typeof item !== 'object') {
      throw buatErrorRamah(`Item transaksi ke-${indeks + 1} tidak valid.`)
    }

    const produkIdMentah = item.produkId ?? item.product_id ?? item.id
    if (produkIdMentah === null || produkIdMentah === undefined || String(produkIdMentah).trim() === '') {
      throw buatErrorRamah(`ID produk pada item ke-${indeks + 1} kosong.`)
    }

    const nama = validasiTeksWajib(
      item.nama ?? item.name ?? item.product_name_snapshot,
      `Nama produk item ke-${indeks + 1}`,
    )

    const harga = item.harga ?? item.price ?? item.unit_price_snapshot
    if (!Number.isInteger(harga) || harga <= 0) {
      throw buatErrorRamah(`Harga "${nama}" harus bilangan bulat rupiah lebih dari 0.`)
    }

    const jumlah = item.jumlah ?? item.qty ?? item.quantity
    if (!Number.isInteger(jumlah) || jumlah <= 0) {
      throw buatErrorRamah(`Jumlah "${nama}" harus bilangan bulat minimal 1.`)
    }

    const subtotalHitung = harga * jumlah
    if (item.subtotal !== undefined && (!Number.isInteger(item.subtotal) || item.subtotal !== subtotalHitung)) {
      throw buatErrorRamah(`Subtotal "${nama}" tidak cocok dengan harga × jumlah.`)
    }

    return {
      produkId: String(produkIdMentah).trim(),
      nama,
      harga,
      jumlah,
      subtotal: subtotalHitung,
    }
  })
}

function dapatkanClient(clientOpsional) {
  return clientOpsional || pastikanSupabaseSiap()
}

// ============================================================================
// OPERASI PRODUK (tabel public.products)
// ============================================================================

/**
 * Mengambil daftar produk milik user yang sedang login.
 * Secara default hanya mengembalikan produk aktif (is_active = true).
 */
export async function ambilProduk({ hanyaAktif = true, client } = {}) {
  const sb = dapatkanClient(client)
  let query = sb.from('products').select(KOLOM_PRODUCTS).order('created_at', { ascending: false })

  if (hanyaAktif) {
    query = query.eq('is_active', true)
  }

  const { data, error } = await query
  if (error) throw terjemahkanErrorSupabase(error, 'mengambil daftar produk')
  return data ?? []
}

/**
 * Mengisi produk contoh sintetis pertama kali jika katalog user masih kosong.
 * Aman dipanggil ulang: tidak akan menduplikasi jika sudah ada baris di products.
 */
let seedSedangBerjalan = null

export function seedProdukAwal(produkAwal = [], opsi = {}) {
  // Kalau dipanggil dua kali bersamaan (mis. React StrictMode), pakai proses yang sama
  // supaya produk contoh tidak masuk dobel.
  if (!seedSedangBerjalan) {
    seedSedangBerjalan = isiProdukAwal(produkAwal, opsi).finally(() => {
      seedSedangBerjalan = null
    })
  }
  return seedSedangBerjalan
}

async function isiProdukAwal(produkAwal, { client } = {}) {
  if (!Array.isArray(produkAwal) || produkAwal.length === 0) {
    return []
  }

  const sb = dapatkanClient(client)
  const { data: sudahAda, error: cekError } = await sb.from('products').select('id').limit(1)
  if (cekError) throw terjemahkanErrorSupabase(cekError, 'memeriksa katalog produk awal')

  if (Array.isArray(sudahAda) && sudahAda.length > 0) {
    return ambilProduk({ hanyaAktif: false, client: sb })
  }

  const daftarPayload = produkAwal.map((item) => siapkanPayloadProduk(item, { wajibNamaHarga: true }))
  const { data, error } = await sb.from('products').insert(daftarPayload).select(KOLOM_PRODUCTS)

  if (error) throw terjemahkanErrorSupabase(error, 'mengisi produk contoh awal')
  return data ?? []
}

/**
 * Menambahkan 1 produk baru ke tabel products (user_id diisi otomatis oleh auth.uid()).
 */
export async function tambahProduk(data, { client } = {}) {
  const payload = siapkanPayloadProduk(data, { wajibNamaHarga: true })
  const sb = dapatkanClient(client)

  const { data: tersimpan, error } = await sb
    .from('products')
    .insert([payload])
    .select(KOLOM_PRODUCTS)
    .single()

  if (error) throw terjemahkanErrorSupabase(error, 'menambahkan produk baru')
  return tersimpan
}

/**
 * Memperbarui kolom produk yang diizinkan (name, price, category, emoji, stock, is_active).
 */
export async function ubahProduk(id, patch, { client } = {}) {
  const idBersih = validasiTeksWajib(id, 'ID produk')
  const pembaruan = siapkanPayloadProduk(patch, { wajibNamaHarga: false })

  if (Object.keys(pembaruan).length === 0) {
    throw buatErrorRamah('Tidak ada perubahan data produk yang dikirim.')
  }

  const sb = dapatkanClient(client)
  const { data: diperbarui, error } = await sb
    .from('products')
    .update(pembaruan)
    .eq('id', idBersih)
    .select(KOLOM_PRODUCTS)
    .single()

  if (error) throw terjemahkanErrorSupabase(error, 'memperbarui produk')
  return diperbarui
}

/**
 * Soft-deactivate (atau aktifkan kembali) produk tanpa menghapus riwayat transaksi.
 */
export async function nonaktifkanProduk(id, isActive = false, { client } = {}) {
  const idBersih = validasiTeksWajib(id, 'ID produk')
  if (typeof isActive !== 'boolean') {
    throw buatErrorRamah('Nilai isActive harus true atau false.')
  }

  const sb = dapatkanClient(client)
  const { data: diperbarui, error } = await sb
    .from('products')
    .update({ is_active: isActive })
    .eq('id', idBersih)
    .select(KOLOM_PRODUCTS)
    .single()

  if (error) throw terjemahkanErrorSupabase(error, 'mengubah status aktif produk')
  return diperbarui
}

// ============================================================================
// OPERASI TRANSAKSI (tabel public.sales dengan kolom items jsonb)
// ============================================================================

/**
 * Mengambil seluruh riwayat transaksi milik user yang sedang login (terbaru di atas).
 */
export async function ambilTransaksi({ client } = {}) {
  const sb = dapatkanClient(client)
  const { data, error } = await sb
    .from('sales')
    .select(KOLOM_SALES)
    .order('created_at', { ascending: false })

  if (error) throw terjemahkanErrorSupabase(error, 'mengambil riwayat transaksi')
  return data ?? []
}

/**
 * Menyimpan 1 transaksi atomik beserta snapshot item belanja ke kolom items jsonb.
 * Memvalidasi seluruh angka sebagai integer rupiah dan daftar item tidak kosong.
 */
export async function simpanTransaksi(
  { items, total, paid, change, method = 'tunai', receipt_number } = {},
  { client } = {},
) {
  const nomorStruk = validasiTeksWajib(receipt_number, 'Nomor struk (receipt_number)')
  const itemsBersih = normalisasiItemTransaksi(items)
  const totalHitung = itemsBersih.reduce((jumlah, item) => jumlah + item.subtotal, 0)

  if (!Number.isInteger(total) || total <= 0) {
    throw buatErrorRamah('Total transaksi harus bilangan bulat rupiah lebih dari 0.')
  }
  if (total !== totalHitung) {
    throw buatErrorRamah(
      `Total transaksi (${total}) tidak sama dengan jumlah subtotal item (${totalHitung}).`,
    )
  }

  if (!Number.isInteger(paid) || paid < total) {
    throw buatErrorRamah(
      'Uang bayar (paid) harus bilangan bulat rupiah dan minimal sama dengan total belanja.',
    )
  }

  const kembalian = change === undefined ? paid - total : change
  if (!Number.isInteger(kembalian) || kembalian !== paid - total) {
    throw buatErrorRamah('Nilai kembalian (change) harus bilangan bulat dan sama dengan paid - total.')
  }

  const metodeBersih = typeof method === 'string' ? method.trim().toLowerCase() : ''
  if (!METODE_SAH.has(metodeBersih)) {
    throw buatErrorRamah('Metode bayar tidak valid. Pilih tunai, qris, atau transfer.')
  }

  const payload = {
    receipt_number: nomorStruk,
    items: itemsBersih,
    total,
    paid,
    change: kembalian,
    method: metodeBersih,
    status: 'selesai',
  }

  const sb = dapatkanClient(client)
  const { data: tersimpan, error } = await sb
    .from('sales')
    .insert([payload])
    .select(KOLOM_SALES)
    .single()

  if (error) throw terjemahkanErrorSupabase(error, 'menyimpan transaksi')
  return tersimpan
}

/**
 * Mengubah status transaksi ('selesai' | 'dibatalkan') tanpa menghapus baris transaksi.
 * Catatan: memerlukan GRANT UPDATE (status) opsional di supabase/schema.sql (Bonus B-8).
 */
export async function ubahStatusTransaksi(id, status, { client } = {}) {
  const idBersih = validasiTeksWajib(id, 'ID transaksi')
  const statusBersih = typeof status === 'string' ? status.trim().toLowerCase() : ''

  if (!STATUS_TRANSAKSI_SAH.has(statusBersih)) {
    throw buatErrorRamah('Status transaksi hanya boleh "selesai" atau "dibatalkan".')
  }

  const sb = dapatkanClient(client)
  const { data: diperbarui, error } = await sb
    .from('sales')
    .update({ status: statusBersih })
    .eq('id', idBersih)
    .select(KOLOM_SALES)
    .single()

  if (error) throw terjemahkanErrorSupabase(error, 'mengubah status transaksi')
  return diperbarui
}

// ============================================================================
// LOGIN (Supabase Auth). Akun demo dibuat mentor, peserta hanya masuk/keluar.
// ============================================================================

export async function ambilSesi() {
  const { data, error } = await pastikanSupabaseSiap().auth.getSession()
  if (error) throw terjemahkanErrorSupabase(error, 'memeriksa sesi login')
  return data.session
}

// Memanggil callback(sesi) setiap kali status login berubah. Mengembalikan fungsi berhenti.
export function pantauSesi(callback) {
  const { data } = pastikanSupabaseSiap().auth.onAuthStateChange((_kejadian, sesi) => callback(sesi))
  return () => data.subscription.unsubscribe()
}

export async function masuk(email, password) {
  const emailBersih = validasiTeksWajib(email, 'Email')
  const passwordBersih = validasiTeksWajib(password, 'Password')
  const { data, error } = await pastikanSupabaseSiap().auth.signInWithPassword({
    email: emailBersih,
    password: passwordBersih,
  })
  if (error) {
    if (String(error.message).toLowerCase().includes('invalid login credentials')) {
      throw buatErrorRamah('Email atau password salah. Cek lagi akun demo dari mentor.', 'AUTH_SALAH', error)
    }
    throw terjemahkanErrorSupabase(error, 'masuk')
  }
  return data.session
}

export async function keluar() {
  const { error } = await pastikanSupabaseSiap().auth.signOut()
  if (error) throw terjemahkanErrorSupabase(error, 'keluar')
}

// ============================================================================
// PENGATURAN TAMPILAN (hanya di browser ini, bukan di database)
// ============================================================================

const KUNCI_TEMA = 'kasirmini.tema'

export function ambilTema() {
  try {
    return localStorage.getItem(KUNCI_TEMA) === 'gelap' ? 'gelap' : 'terang'
  } catch {
    return 'terang'
  }
}

export function simpanTema(tema) {
  try {
    localStorage.setItem(KUNCI_TEMA, tema === 'gelap' ? 'gelap' : 'terang')
  } catch {
    // Browser menolak penyimpanan (mode privat). Tema tetap berlaku sampai halaman ditutup.
  }
}
