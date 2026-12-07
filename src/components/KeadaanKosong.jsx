export default function KeadaanKosong({ emoji = '📭', judul, keterangan, children }) {
  return (
    <div className="kosong">
      <div className="kosong-emoji" aria-hidden="true">{emoji}</div>
      <p className="kosong-judul">{judul}</p>
      {keterangan && <p className="kosong-keterangan">{keterangan}</p>}
      {children}
    </div>
  )
}
