// 🔒 JANGAN DIUBAH SAAT KELAS. Layar masuk memakai akun demo dari mentor.
import { useState } from 'react'
import toko from '../config/toko.js'
import { masuk } from '../data/penyimpanan.js'
import LabelMode from './LabelMode.jsx'
import Tombol from './Tombol.jsx'

export default function FormMasuk() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [sedangMasuk, setSedangMasuk] = useState(false)
  const [pesanError, setPesanError] = useState('')

  async function kirim(e) {
    e.preventDefault()
    setPesanError('')
    setSedangMasuk(true)
    try {
      await masuk(email, password)
      // Tidak perlu pindah halaman manual: GerbangMasuk otomatis tahu kamu sudah masuk.
    } catch (err) {
      setPesanError(err.message)
      setSedangMasuk(false)
    }
  }

  return (
    <main className="layar-masuk">
      <form className="kartu-masuk form" onSubmit={kirim}>
        <div className="masuk-kepala">
          <span className="masuk-emoji" aria-hidden="true">{toko.emoji}</span>
          <h1>Masuk ke {toko.nama}</h1>
          <LabelMode />
        </div>
        <label>
          Email akun demo
          <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="toko01@kelas-kasir.test" required />
        </label>
        <label>
          Password
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {pesanError && <p className="pesan-error">{pesanError}</p>}
        <Tombol type="submit" besar sedangMemuat={sedangMasuk} teksMemuat="Masuk…">Masuk</Tombol>
        <p className="masuk-catatan">Pakai akun demo yang dikirim mentor, bukan email & password pribadimu.</p>
      </form>
    </main>
  )
}
