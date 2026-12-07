// Logika hitung kasir. Semua fungsi "murni": tidak menyentuh database atau tampilan,
// jadi mudah dicek dengan contoh angka (lihat transaksi.test.js).
// Semua uang = bilangan bulat rupiah.
//
// Bentuk item keranjang: { produkId, nama, harga, jumlah }
// Bentuk produk dari database: { id, name, price, category, emoji, stock, is_active }
// Bentuk transaksi dari database: { receipt_number, items, total, paid, change, status, created_at }

export function hitungSubtotal(item) {
  return item.harga * item.jumlah
}

export function hitungTotal(keranjang) {
  return keranjang.reduce((jumlah, item) => jumlah + hitungSubtotal(item), 0)
}

// Hasil negatif berarti uangnya kurang.
export function hitungKembalian(total, bayar) {
  return bayar - total
}

// Membaca isian uang dari input. "15000" → 15000. Kosong, desimal ("5000.5"), atau minus → null.
export function bacaUangBulat(teks) {
  const bersih = String(teks ?? '').trim()
  if (!/^\d+$/.test(bersih)) return null
  const angka = Number(bersih)
  return Number.isSafeInteger(angka) ? angka : null
}

function tanggalPendek(tanggal) {
  const y = tanggal.getFullYear()
  const m = String(tanggal.getMonth() + 1).padStart(2, '0')
  const d = String(tanggal.getDate()).padStart(2, '0')
  return `${y}${m}${d}`
}

// TRX-YYYYMMDD-NNN, NNN urut per hari (mulai dari 001).
export function buatNomorTransaksi(daftarTrx, tanggal = new Date()) {
  const awalan = `TRX-${tanggalPendek(tanggal)}-`
  const terbesar = daftarTrx
    .filter((t) => typeof t.receipt_number === 'string' && t.receipt_number.startsWith(awalan))
    .reduce((maks, t) => Math.max(maks, Number(t.receipt_number.slice(awalan.length)) || 0), 0)
  return awalan + String(terbesar + 1).padStart(3, '0')
}

// Menyiapkan data transaksi untuk simpanTransaksi() di penyimpanan.js.
// Nama & harga DISALIN (snapshot) dari keranjang supaya transaksi lama tidak ikut berubah
// kalau produknya nanti diubah atau dinonaktifkan.
export function buatPayloadTransaksi({ keranjang, bayar, daftarTrx, waktu = new Date(), metode = 'tunai' }) {
  const items = keranjang.map((i) => ({
    produkId: i.produkId,
    nama: i.nama,
    harga: i.harga,
    jumlah: i.jumlah,
    subtotal: hitungSubtotal(i),
  }))
  const total = hitungTotal(keranjang)
  return {
    receipt_number: buatNomorTransaksi(daftarTrx, waktu),
    items,
    total,
    paid: bayar,
    change: hitungKembalian(total, bayar),
    method: metode,
  }
}

// Mencegah "keranjang basi": setiap daftar produk berubah, keranjang ikut disesuaikan.
// - nama & harga ikut produk terbaru
// - produk yang hilang atau dinonaktifkan dikeluarkan
// - jumlah dipangkas kalau melebihi stok (stok null = tidak dihitung)
export function sinkronkanKeranjang(keranjang, daftarProduk) {
  return keranjang
    .map((item) => {
      const p = daftarProduk.find((x) => x.id === item.produkId)
      if (!p || p.is_active === false) return null
      const jumlah = p.stock == null ? item.jumlah : Math.min(item.jumlah, p.stock)
      return { ...item, nama: p.name, harga: p.price, jumlah }
    })
    .filter((item) => item && item.jumlah > 0)
}

// Bonus B-5: ringkasan penjualan pada tanggal tertentu (transaksi dibatalkan tidak dihitung).
export function ringkasanHarian(daftarTrx, tanggal = new Date()) {
  const hari = tanggalPendek(tanggal)
  const hariIni = daftarTrx.filter(
    (t) => t.status !== 'dibatalkan' && tanggalPendek(new Date(t.created_at)) === hari,
  )
  const perProduk = {}
  hariIni.forEach((t) =>
    t.items.forEach((i) => {
      perProduk[i.nama] = (perProduk[i.nama] || 0) + i.jumlah
    }),
  )
  const terlaris = Object.entries(perProduk).sort((a, b) => b[1] - a[1])[0]
  return {
    jumlahTransaksi: hariIni.length,
    totalPenjualan: hariIni.reduce((n, t) => n + t.total, 0),
    terlaris: terlaris ? { nama: terlaris[0], jumlah: terlaris[1] } : null,
  }
}

// Bonus B-1: stok baru setelah transaksi. Hanya produk yang stoknya dihitung (bukan null).
// Hasil: [{ id, stock }] untuk dikirim lewat ubahProduk().
export function hitungStokBaru(daftarProduk, keranjang) {
  return keranjang
    .map((item) => {
      const p = daftarProduk.find((x) => x.id === item.produkId)
      if (!p || p.stock == null) return null
      return { id: p.id, stock: Math.max(0, p.stock - item.jumlah) }
    })
    .filter(Boolean)
}
