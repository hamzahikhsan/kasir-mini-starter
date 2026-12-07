# Kasir Mini — Starter Kelas Vibe Coding

Starter aplikasi kasir untuk kelas **Vibe Coding: Bikin Aplikasi Kasir Pakai AI** (Crygle Academy).

Login dan sambungan ke database online (Supabase) **sudah disiapkan**. Tugasmu adalah membangun fiturnya bersama AI agent (Antigravity).

Stack yang dipakai:
- React + Vite (JavaScript)
- CSS biasa
- Supabase
- Vercel

> **Mode Belajar · Data Contoh.** Aplikasi ini untuk belajar. Jangan dipakai untuk uang sungguhan, dan jangan isi dengan data pribadi orang lain.

## Cabang (titik mulai & titik susul)

| Cabang | Isi | Dipakai kapan |
|---|---|---|
| `main-awal` | Login + sambungan database + aturan AI. Setelah login: "Segera hadir". | **Titik mulai Malam 1** |
| `malam-1` | + header toko, tab, halaman Produk (tambah/ubah/nonaktifkan) | Awal Malam 2 kalau tertinggal |
| `malam-2` | + layar Kasir, keranjang, bayar & kembalian, Riwayat | Awal Malam 3 kalau tertinggal |
| `main` | + bonus: stok, struk cetak, mode gelap, ringkasan hari ini, ekspor CSV | Contoh hasil akhir (demo mentor) |

Untuk pindah cabang, misalnya ke `malam-1`:

```bash
git switch malam-1
```

## Cara menjalankan

1. Salin `.env.example` menjadi `.env.local`.
2. Isi 2 baris di `.env.local` dengan nilai yang dikirim mentor:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
3. Jalankan:

```bash
npm install
npm run dev      # buka http://localhost:5173 lalu login pakai akun demo dari mentor
npm test         # cek otomatis hitungan kasir & ekspor CSV
npm run lint     # cek kerapian kode
npm run build    # yang dijalankan Vercel saat deploy
```

`.env.local` **tidak ikut** ke GitHub (sudah diatur di `.gitignore`). Jangan pernah kirim isinya ke chat atau ke AI.

## Online di Vercel

1. Push ke GitHub.
2. Buka vercel.com, login dengan GitHub, klik **Add New Project**, lalu pilih repo ini.
3. Di **Environment Variables**, isi 2 kunci yang sama dengan `.env.local`.
4. Klik **Deploy**.

Kalau mengubah Environment Variables setelah deploy, klik **Redeploy**.

## File yang jangan diubah 🔒

- `src/data/penyimpanan.js`
- `src/lib/supabaseClient.js`
- `src/components/GerbangMasuk.jsx`
- `src/components/FormMasuk.jsx`
- `src/main.jsx`
- `supabase/schema.sql`
- `.env*`
- `vercel.json`

Daftar lengkap dan alasannya ada di `AGENTS.md`.

## Untuk mentor

Cara menyiapkan database kelas ada di [PANDUAN-MENTOR.md](PANDUAN-MENTOR.md).
