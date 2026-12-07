# PROJECT_CONTEXT.md — Ringkasan Proyek untuk AI Lain

Pakai file ini kalau ingin meminta pendapat AI lain (misalnya OpenBot) tanpa harus menjelaskan dari awal.

> **ATURAN: NOL RAHASIA.** Jangan tulis isi `.env.local`, kunci, password akun demo, token, atau data pribadi siapa pun di sini. Cukup tulis **nama** variabelnya (`VITE_SUPABASE_URL`), jangan nilainya.

## 1. Identitas proyek

- **Nama toko:** [contoh: Kantin Bu Sari 🍱]
- **Status:** Mode Belajar · Data Contoh. Bukan aplikasi untuk uang sungguhan.
- **Stack:** React + Vite (JavaScript), CSS biasa dengan token, Supabase (login + 2 tabel), Vercel.
- **Sudah selesai:** [contoh: login, halaman Produk, Kasir + keranjang, Riwayat]

## 2. Peta file & data

- `src/data/penyimpanan.js`: satu-satunya pintu ke database (🔒 jangan diubah).
- `src/utils/transaksi.js`: hitungan kasir (sudah dites).
- `src/pages/`: halaman Kasir, Produk, Riwayat.
- Tabel `products`: `id, name, price, category, emoji, stock, is_active`.
- Tabel `sales`: `receipt_number, items [{produkId, nama, harga, jumlah, subtotal}], total, paid, change, method, status, created_at`.

## 3. Kondisi terakhir

- **Cabang git:** [main-awal / malam-1 / malam-2 / main]
- **Hasil `npm test` / `npm run lint` / `npm run build`:** [tulis hasil sebenarnya]
- **Masalah sekarang:** [pesan error persis, tanpa kunci, + apa yang terakhir dilakukan]

## 4. Pertanyaan untuk AI lain

- **Satu pertanyaan fokus:** [contoh: kenapa total di keranjang tidak berubah setelah harga produk diubah?]
- **File yang boleh dibaca:** [1–3 file]
- **Jangan sarankan:** mengubah file 🔒, menambah library, atau mematikan RLS.
- **Minta jawaban berupa:** penyebab (bahasa sederhana) dan rencana perbaikan maksimal 5 poin.

## 5. Dibawa balik ke Antigravity

- **Perbaikan yang dipilih:** [...]
- **Cek ulang:** `npm test`, `npm run lint`, `npm run build`, lalu coba di browser.

---

**Sebelum menyalin ke AI lain:**

- [ ] tidak ada kunci, password, atau token di file ini;
- [ ] tidak ada data orang sungguhan.
