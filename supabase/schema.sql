-- ============================================================================
-- Kasir Mini — Skema Utama Supabase (2 Tabel: products + sales dengan items jsonb)
-- Target: Kelas Trial Vibe Coding (Jalur Langsung Supabase + Vercel)
-- Mode: Demo Belajar · Data Sintetis
--
-- Kenapa 2 tabel dengan items jsonb?
-- 1. Mendukung keranjang multi-item dalam 1 nomor struk (TRX-YYYYMMDD-NNN).
-- 2. Checkout cukup 1x INSERT atomik ke tabel sales (tidak perlu 3 tabel + RPC
--    yang rawan transaksi setengah tersimpan dari browser).
-- 3. Snapshot nama & harga tersimpan aman di kolom items jsonb.
-- 4. RLS tetap sederhana: langsung mengecek (select auth.uid()) = user_id.
-- ============================================================================

-- Ekstensi UUID bawaan Supabase (umumnya sudah aktif; aman dijalankan ulang).
create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. TABEL PRODUCTS (Katalog produk milik tiap akun demo/toko)
-- ----------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  -- user_id diisi otomatis dari JWT user yang login (tidak perlu dikirim browser)
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) > 0),
  -- Harga memakai bilangan bulat rupiah (bigint agar aman sampai skala besar)
  price bigint not null check (price > 0),
  category text not null default 'Lainnya' check (char_length(trim(category)) > 0),
  emoji text not null default '📦',
  -- stock NULL artinya stok tidak dilacak; 0 artinya habis (badge "Kosong")
  stock integer check (stock is null or stock >= 0),
  -- Soft-deactivate: produk dinonaktifkan (false), bukan dihapus permanen
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

comment on table public.products is 'Katalog produk Kasir Mini per pengguna (mode demo belajar).';
comment on column public.products.price is 'Harga satuan dalam bilangan bulat rupiah (> 0).';
comment on column public.products.is_active is 'Soft-deactivate: false menyembunyikan produk dari kasir tanpa menghapus riwayat.';

-- ----------------------------------------------------------------------------
-- 2. TABEL SALES (Riwayat transaksi multi-item + snapshot harga/nama)
-- ----------------------------------------------------------------------------
-- Format contoh isi kolom items (jsonb array):
-- [
--   {
--     "produkId": "550e8400-e29b-41d4-a716-446655440000",
--     "nama": "Indomie Goreng",
--     "harga": 3500,
--     "jumlah": 2,
--     "subtotal": 7000
--   }
-- ]
create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  receipt_number text not null check (char_length(trim(receipt_number)) > 0),
  items jsonb not null check (
    jsonb_typeof(items) = 'array'
    and jsonb_array_length(items) > 0
  ),
  -- Seluruh nominal uang dalam bilangan bulat rupiah
  total bigint not null check (total > 0),
  paid bigint not null check (paid >= total),
  change bigint not null check (change = paid - total),
  method text not null default 'tunai' check (method in ('tunai', 'qris', 'transfer')),
  status text not null default 'selesai' check (status in ('selesai', 'dibatalkan')),
  created_at timestamptz not null default now(),
  -- Cegah nomor struk ganda pada akun yang sama
  constraint sales_user_receipt_unique unique (user_id, receipt_number)
);

comment on table public.sales is 'Transaksi Kasir Mini dengan snapshot item di kolom items jsonb.';
comment on column public.sales.items is 'Array JSON snapshot item: [{produkId, nama, harga, jumlah, subtotal}].';
comment on column public.sales.method is 'tunai, qris, atau transfer (non-tunai hanya dicatat manual, bukan verifikasi otomatis).';

-- ----------------------------------------------------------------------------
-- 3. INDEX PERFORMA KUERI RIWAYAT & KATALOG
-- ----------------------------------------------------------------------------
create index if not exists idx_products_user_created
  on public.products (user_id, created_at desc);

create index if not exists idx_sales_user_created
  on public.sales (user_id, created_at desc);

-- ----------------------------------------------------------------------------
-- 4. KEAMANAN: ROW LEVEL SECURITY (RLS) + GRANT MINIMUM (ANTI ERROR 42501)
-- ----------------------------------------------------------------------------
-- Penting: Postgres mengecek hak GRANT tabel lebih dulu sebelum mengecek policy RLS.
-- Cabut semua hak bawaan lalu berikan hanya hak minimum ke peran authenticated.

alter table public.products enable row level security;
alter table public.sales enable row level security;

revoke all on table public.products from anon, authenticated;
revoke all on table public.sales from anon, authenticated;

-- Produk: boleh baca, tambah, dan ubah (termasuk nonaktifkan is_active = false).
-- Sengaja TANPA DELETE agar produk tidak dihapus permanen.
grant select, insert, update on table public.products to authenticated;

-- Transaksi: append-only (hanya baca & tambah). Riwayat tidak boleh dihapus/diedit.
grant select, insert on table public.sales to authenticated;

-- Policy tabel products (idempoten: drop dulu jika sudah ada)
drop policy if exists "products_select_own" on public.products;
create policy "products_select_own"
  on public.products
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "products_insert_own" on public.products;
create policy "products_insert_own"
  on public.products
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "products_update_own" on public.products;
create policy "products_update_own"
  on public.products
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Policy tabel sales
drop policy if exists "sales_select_own" on public.sales;
create policy "sales_select_own"
  on public.sales
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "sales_insert_own" on public.sales;
create policy "sales_insert_own"
  on public.sales
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- ----------------------------------------------------------------------------
-- OPSIONAL (Misi Bonus B-8: Batalkan transaksi tanpa mengubah total/item)
-- Jangan dijalankan di jalur inti kecuali fitur pembatalan diaktifkan.
-- Column-level GRANT memastikan hanya kolom status yang boleh diubah dari browser.
-- ----------------------------------------------------------------------------
-- grant update (status) on table public.sales to authenticated;
--
-- drop policy if exists "sales_update_status_own" on public.sales;
-- create policy "sales_update_status_own"
--   on public.sales
--   for update
--   to authenticated
--   using ((select auth.uid()) = user_id)
--   with check ((select auth.uid()) = user_id and status in ('selesai', 'dibatalkan'));
