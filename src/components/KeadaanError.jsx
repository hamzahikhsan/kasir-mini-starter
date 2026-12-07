import Tombol from './Tombol.jsx'

// Tampil saat ada masalah (koneksi putus, belum login, .env.local kosong).
// onCobaLagi opsional: kalau diisi, muncul tombol "Coba Lagi".
export default function KeadaanError({ judul = 'Ada masalah', pesan, onCobaLagi }) {
  return (
    <div className="keadaan-error" role="alert">
      <div className="keadaan-error-emoji" aria-hidden="true">⚠️</div>
      <p className="keadaan-error-judul">{judul}</p>
      {pesan && <p className="keadaan-error-pesan">{pesan}</p>}
      {onCobaLagi && <Tombol onClick={onCobaLagi}>Coba Lagi</Tombol>}
    </div>
  )
}
