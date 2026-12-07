-- ============================================================================
-- Membuat akun demo kelas lewat SQL Editor (alternatif cepat dari dashboard).
-- Sudah diuji di project Supabase sungguhan (7 Des 2026): akun langsung bisa login.
--
-- CARA PAKAI:
-- 1. Ganti setiap 'GANTI-PASSWORD-xx' dengan password acak yang berbeda-beda.
--    Simpan daftar email+password di password manager mentor, JANGAN commit file yang sudah diisi.
-- 2. Tambah/kurangi baris di bagian VALUES sesuai jumlah peserta.
-- 3. Jalankan di SQL Editor project kelas. Akun yang emailnya sudah ada akan gagal (unik).
-- ============================================================================
with baru as (
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change,
    email_change_token_current, phone_change, phone_change_token, reauthentication_token)
  select '00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated', v.email,
    extensions.crypt(v.pw, extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '', '', '', '', ''
  from (values
    ('toko01@kelas-kasir.test', 'GANTI-PASSWORD-01'),
    ('toko02@kelas-kasir.test', 'GANTI-PASSWORD-02'),
    ('toko03@kelas-kasir.test', 'GANTI-PASSWORD-03')
  ) as v(email, pw)
  returning id, email
)
insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), id, id::text,
  jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true),
  'email', now(), now(), now()
from baru
returning user_id;
