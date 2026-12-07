# Panduan Mentor — Menyiapkan Supabase Kelas (Shared Classroom)

Satu project Supabase dipakai bersama oleh seluruh kelas. Setiap peserta login dengan akun demo sendiri. RLS memastikan setiap akun hanya melihat datanya sendiri.

Lakukan langkah di bawah **H-3 s/d H-1**, jangan saat kelas berlangsung.

## 1. Buat project

1. Buka supabase.com dan login dengan akun mentor.
2. Klik **New project**, beri nama `kelas-kasir-mini`, region Singapore.
3. Simpan **database password** di password manager mentor. Jangan bagikan ke siapa pun.

## 2. Jalankan skema

1. Buka **SQL Editor**, klik **New query**.
2. Tempel seluruh isi `supabase/schema.sql`, lalu klik **Run**.
3. Cek di **Table Editor**: tabel `products` dan `sales` sudah ada, dan keduanya berlabel RLS enabled.

Blok "OPSIONAL B-8" di bagian bawah file tidak perlu dijalankan. Starter belum memakai fitur batal transaksi.

## 3. Atur login

Buka **Authentication → Sign In / Providers → Email**, lalu:

- **Confirm email: OFF**
- **Allow new users to sign up: OFF**. Peserta hanya login dengan akun buatan mentor.

Lalu buka **Authentication → URL Configuration**:

- **Site URL:** link Vercel demo mentor, atau `http://localhost:5173` untuk sementara.
- **Redirect URLs:** tambahkan `http://localhost:5173/**` dan `https://*.vercel.app/**`.

## 4. Buat akun demo

1. Buka **Authentication → Users → Add user → Create new user**.
2. Buat akun `toko01@kelas-kasir.test` s/d `toko30@kelas-kasir.test`, dengan **Auto Confirm User** dicentang.
3. Beri password acak yang berbeda untuk setiap akun. Jangan pakai password pribadi siapa pun.
4. Siapkan juga `mentor01@kelas-kasir.test` untuk demo.

Akun dibagikan ke peserta **lewat pesan pribadi**, satu akun per peserta. Jangan dibagikan di grup.

**Cara cepat (sudah diuji live):** buka `supabase/buat-akun-demo.sql`, ganti semua password contoh, lalu jalankan di SQL Editor. Akun langsung aktif tanpa konfirmasi email. Jangan commit file yang sudah berisi password asli.

Domain `.test` sengaja dipakai karena tidak bisa menerima email sungguhan. Jadi data peserta tidak pernah terkait ke email pribadi mereka.

## 5. Kunci untuk peserta

Buka **Project Settings → API Keys**. Ambil 2 nilai berikut:

- **Project URL**, untuk `VITE_SUPABASE_URL`
- **Publishable key** (`sb_publishable_...`), untuk `VITE_SUPABASE_PUBLISHABLE_KEY`

Kirim 2 baris ini ke peserta saat pra-sesi H-1.

**Jangan pernah** mengirim **secret key** (`sb_secret_...`) atau `service_role`. Kunci itu bisa menembus RLS. Starter juga menolak berjalan kalau kunci seperti itu dipasang.

## 6. Uji sebelum hari H (wajib)

- [ ] `npm run dev` lalu login `toko01`. Produk contoh otomatis muncul (dari `produkAwal.js`).
- [ ] Tambah produk, lalu refresh. Produknya masih ada, dan baris barunya terlihat di Table Editor `products`.
- [ ] Simpan transaksi. Barisnya masuk ke tabel `sales` dan kolom `items` berisi salinan item.
- [ ] Buka jendela incognito dan login `toko02`. **Tidak terlihat** satu pun produk atau transaksi milik `toko01`.
- [ ] Logout, lalu tidak ada data yang tampil.
- [ ] Deploy versi `main` ke Vercel (isi 2 Environment Variables, lalu Redeploy). Ulangi tes di HP.

**Hasil uji live 7 Des 2026** (project uji `kelas-kasir-mini`, skrip otomatis + browser): 20/20 cek lolos. Yang dicek: login, password salah, produk contoh tidak dobel, tambah/ubah/nonaktifkan, hapus permanen ditolak, transaksi + kembalian, nomor struk dobel ditolak, snapshot harga, transaksi tidak bisa diedit, stok berkurang, akun lain tidak bisa melihat/mengubah/menulis atas nama akun lain, dan tanpa login tidak ada data. Yang belum diuji: deploy Vercel dan HP fisik.

Supabase Security Advisor memberi 1 peringatan: *Leaked Password Protection* nonaktif. Untuk akun demo berpassword acak ini tidak kritis. Kalau ingin diaktifkan: Authentication → Attack Protection (bisa jadi butuh paket berbayar).

## 7. Setelah kelas

- Project Supabase gratis otomatis **pause setelah 7 hari tidak dipakai**. Buka dashboard sehari sebelum kelas berikutnya.
- Untuk mengosongkan data kelas, jalankan `truncate public.sales, public.products;` di SQL Editor. **Data hilang permanen**, jadi pastikan memang sudah tidak dibutuhkan.
- Hapus atau ganti password akun demo sebelum batch berikutnya.

## Catatan batas teknis (Honesty Gate)

RLS hanya memastikan setiap akun memegang barisnya sendiri. Harga, total, dan stok masih dihitung di browser, sehingga pemilik akun bisa memanipulasi datanya sendiri lewat DevTools. Ini wajar untuk kelas belajar, tapi **bukan** untuk toko sungguhan. Validasi di server (RPC) adalah materi Kelas Lanjutan.
