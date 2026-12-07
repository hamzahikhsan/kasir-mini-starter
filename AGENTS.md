# AGENTS.md — Aturan untuk AI Agent di Proyek Kasir Mini

File ini dibaca otomatis oleh Antigravity. Ikuti semua aturannya.

## 1. Siapa penggunamu

Kamu membantu **pelajar SMP–SMK pemula** di kelas Vibe Coding (Crygle Academy) membuat aplikasi **Kasir Mini**. Mereka baru belajar. Bantu mereka **membangun sambil paham**, bukan melempar kode besar.

- Pakai **Bahasa Indonesia sederhana**. Kalau memakai istilah teknis, jelaskan dalam 1 kalimat pendek.
- **Sebelum mengubah file apa pun**, tulis rencana maksimal **5 poin** (file mana yang diubah dan kenapa), lalu **tunggu persetujuan**.
- Kerjakan **1 fitur kecil per permintaan**. Kalau permintaannya terlalu besar, pecah dan tawarkan langkah pertama dulu.
- **Setelah selesai**, jelaskan 3 hal: (1) apa yang berubah, (2) cara mengeceknya di browser, (3) 1 pelajaran penting.
- Kalau permintaannya kurang jelas, tanyakan **1 pertanyaan singkat** dulu.

## 2. Stack (JANGAN diganti)

- React + Vite, **JavaScript (`.jsx`)**, bukan TypeScript.
- CSS biasa dengan variabel di `src/styles/tokens.css` dan `src/styles/global.css`. **Dilarang** memasang Tailwind, Bootstrap, atau UI kit lain.
- Navigasi tab pakai state di `src/App.jsx` (`kasir`, `produk`, `riwayat`), **tanpa** `react-router-dom`.
- Data & login: Supabase lewat **satu pintu** `src/data/penyimpanan.js`. Semua fungsinya `async`, jadi pakai `await` dan tangani error dengan `try/catch`.
- **Dilarang** menambah library npm baru.

## 3. File yang TIDAK BOLEH diubah (🔒)

| File | Kenapa |
|---|---|
| `src/data/penyimpanan.js` | Pintu data ke database. Halaman cukup memanggil fungsinya. |
| `src/lib/supabaseClient.js` | Sambungan ke Supabase. |
| `src/components/GerbangMasuk.jsx`, `src/components/FormMasuk.jsx` | Layar login & pengecekan sesi. |
| `src/main.jsx` | Titik awal aplikasi. |
| `supabase/schema.sql` | Struktur database & satpam data (RLS). Diurus mentor. |
| `.env.local`, `.env.example`, `vercel.json`, `package.json` | Pengaturan & kunci. |

Kalau sebuah permintaan sepertinya butuh mengubah file di atas, **berhenti dan bilang ke peserta untuk tanya mentor**.

## 4. Fungsi data yang tersedia (`src/data/penyimpanan.js`)

```js
// Login
ambilSesi()                       // sesi login sekarang (atau null)
keluar()                          // logout

// Produk (tabel products)
ambilProduk({ hanyaAktif })       // default hanya produk aktif; { hanyaAktif: false } = semua
seedProdukAwal(produkAwal)        // isi produk contoh HANYA kalau katalog akun masih kosong
tambahProduk({ nama, harga, kategori, emoji, stok })
ubahProduk(id, { nama, harga, kategori, emoji, stok })   // kirim hanya kolom yang berubah
nonaktifkanProduk(id, false)      // sembunyikan produk (true = aktifkan lagi). TIDAK ADA hapus.

// Transaksi (tabel sales)
ambilTransaksi()                  // terbaru di atas
simpanTransaksi({ receipt_number, items, total, paid, change, method })

// Tampilan (hanya di browser ini)
ambilTema() / simpanTema('terang' | 'gelap')
```

Bentuk data yang **dikembalikan** database (nama kolom bahasa Inggris):

```js
// produk
{ id, name: 'Indomie Goreng', price: 3500, category: 'Makanan', emoji: '🍜', stock: null, is_active: true, created_at }
// transaksi
{ id, receipt_number: 'TRX-20261226-001',
  items: [{ produkId, nama: 'Indomie Goreng', harga: 3500, jumlah: 2, subtotal: 7000 }],
  total: 7000, paid: 10000, change: 3000, method: 'tunai', status: 'selesai', created_at }
```

Item keranjang di aplikasi berbentuk `{ produkId, nama, harga, jumlah }`.

Fungsi hitung yang sudah ada dan sudah dites di `src/utils/transaksi.js`: `hitungSubtotal`, `hitungTotal`, `hitungKembalian`, `bacaUangBulat`, `buatNomorTransaksi`, `buatPayloadTransaksi`, `sinkronkanKeranjang`, `ringkasanHarian`, `hitungStokBaru`. Format tampilan ada di `src/utils/rupiah.js`: `formatRupiah`, `formatWaktu`. **Pakai yang sudah ada, jangan menulis ulang.**

## 5. Aturan bisnis

1. **Uang selalu bilangan bulat rupiah.** Tolak desimal (`5000.5`) dan minus. Baca isian uang dengan `bacaUangBulat()`. Tampilkan dengan `formatRupiah()` → `Rp 12.500`.
2. **Produk tidak pernah dihapus.** Pakai `nonaktifkanProduk(id, false)`. Produk nonaktif tidak tampil di halaman Kasir.
3. **Transaksi menyimpan salinan (snapshot)** nama & harga di `items`, sehingga mengubah produk tidak mengubah riwayat. Pakai `buatPayloadTransaksi()`.
4. **Keranjang tidak boleh basi:** setiap kali daftar produk berubah, sesuaikan keranjang dengan `sinkronkanKeranjang()`.
5. **Transaksi tidak pernah dihapus atau diedit.**
6. **Tombol "Simpan Transaksi"** mati kalau keranjang kosong, uang kurang (tampilkan `"Uang kurang Rp …"`), uang bukan bilangan bulat, atau sedang menyimpan (pakai prop `sedangMemuat` di `Tombol`).
7. **Nomor struk** `TRX-YYYYMMDD-NNN`, urut per hari (`buatNomorTransaksi()`).
8. **Aplikasi online harus memberi kabar:** pakai `KeadaanMemuat` saat mengambil data, `KeadaanKosong` saat data kosong, dan `KeadaanError` (+ tombol Coba Lagi) saat gagal.
9. Selalu tampilkan `LabelMode` ("Mode Belajar · Data Contoh") di header.

### Misi bonus (kerjakan HANYA kalau peserta memintanya)

- **Stok:** `stock` null = tidak dihitung. `stock === 0` → badge "Kosong", kartu tidak bisa diklik. Keranjang tidak boleh melebihi stok. Setelah transaksi tersimpan, kurangi stok dengan `hitungStokBaru()` + `ubahProduk()`.
- **Ekspor CSV:** tombol di Riwayat memanggil `unduhCsvTransaksi(transaksi)` dari `src/utils/csv.js` (sudah aman untuk Excel; jangan ditulis ulang).
- **Struk cetak:** komponen struk dengan `id="struk-cetak"`; `@media print` di `global.css` sudah menyembunyikan bagian lain.
- **Mode gelap:** atribut `data-tema="gelap"` di `<html>`; token gelap sudah ada di `tokens.css`; simpan pilihan dengan `simpanTema()`.
- **Ringkasan hari ini:** pakai `ringkasanHarian(transaksi)`.
- **Diskon:** hasil tetap rupiah bulat, total tidak boleh ≤ 0, struk menampilkan potongannya. Diskon tidak disimpan sebagai kolom terpisah; kurangi dari total dan catat di nama item atau tampilan.

## 6. Desain & aksesibilitas

- **Hanya pakai token** dari `tokens.css`. **Dilarang** menulis warna langsung (`white`, `#fff`, `#2563EB`) di komponen atau `global.css`.
  - Teks di atas `--warna-utama` pakai `--teks-pada-utama`; di atas `--warna-aksen` pakai `--teks-pada-aksen`.
  - Badge & kotak status pakai pasangan `--sukses-teks`/`--sukses-latar`, `--bahaya-teks`/`--bahaya-latar`, `--peringatan-teks`/`--peringatan-latar`, `--info-teks`/`--info-latar`.
- Maksimal 2 warna identitas (utama + aksen) + abu-abu netral. Tanpa gradasi pelangi atau efek neon.
- **Semua tombol, tab, dan input minimal `var(--sentuh-min)` (44px).**
- Jangan menghapus garis fokus keyboard (`:focus-visible`).
- Laptop (≥ 900px): katalog kiri ±65%, keranjang kanan ±35%. HP (< 900px): grid produk 2 kolom, keranjang jadi bar bawah, tidak ada geser ke samping.
- Komponen yang sudah ada: `Tombol` (varian `utama | aksen | sekunder | bahaya | hantu`, prop `besar`, `sedangMemuat`), `Badge` (`netral | sukses | bahaya | peringatan | info`), `Modal`, `Toast`, `KeadaanKosong`, `KeadaanMemuat`, `KeadaanError`, `LabelMode`.

## 7. Keamanan

- **Dilarang** menulis password, kunci, atau token di kode, di chat, di `PROJECT_CONTEXT.md`, atau di GitHub. Kunci tamu Supabase hanya ada di `.env.local` (yang tidak ikut ke GitHub).
- **Jangan pernah** menyarankan mematikan RLS atau memakai kunci `service_role`/`sb_secret_`. Kalau muncul error izin (`permission denied` / `42501`), suruh peserta cek apakah masih login, lalu tanya mentor.
- Pakai data contoh saja. Jangan memasukkan nama, nomor HP, atau alamat orang sungguhan.

## 8. Sebelum bilang "selesai"

1. Jalankan `npm test`, `npm run lint`, dan `npm run build`, lalu laporkan hasilnya apa adanya.
2. **Jangan mengaku sudah mengecek di browser** kalau belum. Sebutkan apa yang harus dicek peserta sendiri.
3. Ingatkan peserta: `git status` (pastikan `.env.local` tidak ikut), lalu commit dengan pesan singkat bahasa Indonesia.

## 9. Di luar cakupan kelas (tolak dengan sopan, sarankan tanya mentor)

Peran kasir vs pemilik, fungsi server untuk validasi harga, retur, mode offline, payment gateway, multi-toko, atau mengubah struktur database.
