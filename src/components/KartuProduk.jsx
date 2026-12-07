import { formatRupiah } from '../utils/rupiah.js'
import Badge from './Badge.jsx'

// Kalau onKlik diisi, seluruh kartu bisa diklik (dipakai di halaman Kasir).
// Kalau aksi diisi, tombol-tombol aksi tampil di bawah (dipakai di halaman Produk).
export default function KartuProduk({ produk, onKlik, aksi }) {
  // Bonus stok: null = stok tidak dihitung.
  const adaStok = produk.stock != null
  const kosong = adaStok && produk.stock <= 0

  const isi = (
    <>
      {kosong ? (
        <span className="kartu-badge"><Badge warna="bahaya">Kosong</Badge></span>
      ) : (
        adaStok && produk.stock <= 5 && <span className="kartu-badge"><Badge warna="peringatan">Sisa {produk.stock}</Badge></span>
      )}
      <div className="kartu-emoji" aria-hidden="true">{produk.emoji || '📦'}</div>
      <div className="kartu-nama">{produk.name}</div>
      <div className="kartu-harga">{formatRupiah(produk.price)}</div>
      <div className="kartu-kategori">
        {produk.category}
        {adaStok && !onKlik && ` · Stok ${produk.stock}`}
      </div>
    </>
  )

  if (onKlik) {
    return (
      <button type="button" className={`kartu kartu-klik ${kosong ? 'kartu-kosong' : ''}`} onClick={() => onKlik(produk)} disabled={kosong}>
        {isi}
      </button>
    )
  }

  return (
    <div className={`kartu ${produk.is_active ? '' : 'kartu-nonaktif'}`}>
      {isi}
      {aksi && <div className="kartu-aksi">{aksi}</div>}
    </div>
  )
}
