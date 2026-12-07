// Tampil saat data sedang diambil dari internet.
export default function KeadaanMemuat({ teks = 'Memuat…' }) {
  return (
    <div className="memuat" role="status">
      <span className="memuat-putar" aria-hidden="true" />
      <span>{teks}</span>
    </div>
  )
}
