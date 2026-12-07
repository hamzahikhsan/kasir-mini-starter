// 🔒 JANGAN DIUBAH SAAT KELAS.
// Gerbang aplikasi: cek koneksi database → cek login → baru tampilkan App.
// App.jsx hanya dirender kalau sudah login, dan menerima `sesi` (info akun yang sedang masuk).
import { useEffect, useState } from 'react'
import { ambilSesi, pantauSesi, statusKoneksi } from '../data/penyimpanan.js'
import FormMasuk from './FormMasuk.jsx'
import KeadaanError from './KeadaanError.jsx'
import KeadaanMemuat from './KeadaanMemuat.jsx'

export default function GerbangMasuk({ children }) {
  const [sesi, setSesi] = useState(undefined) // undefined = masih dicek, null = belum masuk
  const [error, setError] = useState('')

  useEffect(() => {
    if (!statusKoneksi.siap) return undefined
    ambilSesi()
      .then(setSesi)
      .catch((err) => {
        setError(err.message)
        setSesi(null)
      })
    return pantauSesi(setSesi)
  }, [])

  if (!statusKoneksi.siap) {
    return (
      <main className="layar-masuk">
        <KeadaanError judul="Aplikasi belum tersambung ke database" pesan={statusKoneksi.pesanError} />
      </main>
    )
  }
  if (sesi === undefined) {
    return (
      <main className="layar-masuk">
        <KeadaanMemuat teks="Menyiapkan aplikasi…" />
      </main>
    )
  }
  if (!sesi) {
    return (
      <>
        {error && <p className="pesan-error">{error}</p>}
        <FormMasuk />
      </>
    )
  }
  return children(sesi)
}
