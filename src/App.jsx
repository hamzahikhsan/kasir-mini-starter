import { useEffect, useState } from 'react'
import LabelMode from './components/LabelMode.jsx'
import Tombol from './components/Tombol.jsx'
import toko from './config/toko.js'
import { keluar } from './data/penyimpanan.js'

// App hanya tampil kalau sudah login (lihat components/GerbangMasuk.jsx).
// `sesi.user.email` = email akun demo yang sedang masuk.
export default function App({ sesi }) {
  const [sedangKeluar, setSedangKeluar] = useState(false)

  useEffect(() => {
    document.title = `${toko.nama} · Kasir`
  }, [])

  async function tombolKeluar() {
    setSedangKeluar(true)
    try {
      await keluar()
    } catch {
      setSedangKeluar(false)
    }
  }

  return (
    <main className="layar-masuk">
      <div className="kartu-masuk segera-hadir">
        <div className="masuk-emoji" aria-hidden="true">🚧</div>
        <h1>Segera hadir</h1>
        <LabelMode />
        <p>
          Kamu sudah masuk sebagai <strong>{sesi.user.email}</strong>. Aplikasi kasirmu akan dibangun di sini bersama AI.
        </p>
        <Tombol varian="sekunder" onClick={tombolKeluar} sedangMemuat={sedangKeluar} teksMemuat="Keluar…">
          Keluar
        </Tombol>
      </div>
    </main>
  )
}
