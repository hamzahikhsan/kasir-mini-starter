// 🔒 JANGAN DIUBAH SAAT KELAS.
// Inisialisasi tunggal client Supabase untuk proyek Vite (Kasir Mini).
// Dirancang "gagal ramah": jika .env.local atau Environment Variables Vercel
// belum diisi, aplikasi tidak crash blank screen dan tetap bisa menampilkan
// panduan perbaikan yang jelas bagi peserta.

import { createClient } from '@supabase/supabase-js'

const CONTOH_PLACEHOLDER = ['NAMA-PROJECT', 'TEMPEL_', 'YOUR_PROJECT', 'EXAMPLE']

function bacaEnvVite(envOverride) {
  if (envOverride && typeof envOverride === 'object') return envOverride
  return {
    VITE_SUPABASE_URL:
      typeof import.meta !== 'undefined' && import.meta.env
        ? import.meta.env.VITE_SUPABASE_URL
        : '',
    VITE_SUPABASE_PUBLISHABLE_KEY:
      typeof import.meta !== 'undefined' && import.meta.env
        ? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
        : '',
  }
}

function masihPlaceholder(nilai) {
  const teksAtas = nilai.toUpperCase()
  return CONTOH_PLACEHOLDER.some((pola) => teksAtas.includes(pola))
}

function adalahJwtServiceRole(kunci) {
  const bagian = kunci.split('.')
  if (bagian.length !== 3 || typeof atob !== 'function') return false
  try {
    const base64 = bagian[1].replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(atob(base64))
    return payload?.role === 'service_role'
  } catch {
    return false
  }
}

function terindikasiSecretKey(kunci) {
  const rendah = kunci.toLowerCase()
  if (rendah.startsWith('sb_secret_') || rendah.includes('service_role')) {
    return true
  }
  return adalahJwtServiceRole(kunci)
}

function adalahUrlValid(url) {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' || parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1'
  } catch {
    return false
  }
}

/**
 * Memeriksa kelengkapan & keamanan variabel env Supabase (tanpa melempar exception).
 */
export function validasiKonfigurasiSupabase(envOverride) {
  const env = bacaEnvVite(envOverride)
  const url = typeof env.VITE_SUPABASE_URL === 'string' ? env.VITE_SUPABASE_URL.trim() : ''
  const key =
    typeof env.VITE_SUPABASE_PUBLISHABLE_KEY === 'string'
      ? env.VITE_SUPABASE_PUBLISHABLE_KEY.trim()
      : ''

  if (!url || !key || masihPlaceholder(url) || masihPlaceholder(key)) {
    return {
      siap: false,
      alasan: 'env_kosong',
      urlTerpasang: Boolean(url) && !masihPlaceholder(url),
      keyTerpasang: Boolean(key) && !masihPlaceholder(key),
      pesanError:
        'Konfigurasi Supabase belum diisi. Salin .env.example menjadi .env.local lalu isi VITE_SUPABASE_URL dan VITE_SUPABASE_PUBLISHABLE_KEY (di Vercel: atur Environment Variables lalu klik Redeploy).',
    }
  }

  if (!adalahUrlValid(url)) {
    return {
      siap: false,
      alasan: 'url_tidak_valid',
      urlTerpasang: true,
      keyTerpasang: true,
      pesanError:
        'VITE_SUPABASE_URL tidak valid. Pastikan memakai URL HTTPS project Supabase, contoh: https://kodeproject.supabase.co.',
    }
  }

  if (terindikasiSecretKey(key)) {
    return {
      siap: false,
      alasan: 'secret_key_terdeteksi',
      urlTerpasang: true,
      keyTerpasang: true,
      pesanError:
        'BAHAYA KEAMANAN: Kunci yang dimasukkan terdeteksi sebagai secret/service_role key! Segera hapus dari .env.local atau Vercel, putar/revoke key tersebut di dashboard Supabase, lalu ganti dengan Publishable Key (sb_publishable_...).',
    }
  }

  return {
    siap: true,
    alasan: 'ok',
    urlTerpasang: true,
    keyTerpasang: true,
    pesanError: '',
  }
}

const envSaatIni = bacaEnvVite()

export const statusKonfigurasiSupabase = validasiKonfigurasiSupabase(envSaatIni)

// Jika belum siap, nilai supabase = null agar React tetap bisa me-render
// banner panduan ramah (KeadaanError) alih-alih layar putih kosong.
export const supabase = statusKonfigurasiSupabase.siap
  ? createClient(
      envSaatIni.VITE_SUPABASE_URL.trim(),
      envSaatIni.VITE_SUPABASE_PUBLISHABLE_KEY.trim(),
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      },
    )
  : null

/**
 * Mengembalikan client Supabase aktif atau melempar Error ramah untuk pemula.
 */
export function pastikanSupabaseSiap() {
  if (!supabase) {
    throw new Error(
      statusKonfigurasiSupabase.pesanError ||
        'Koneksi Supabase belum siap. Periksa VITE_SUPABASE_URL dan VITE_SUPABASE_PUBLISHABLE_KEY.',
    )
  }
  return supabase
}
