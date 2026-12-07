import { formatRupiah } from '../utils/rupiah.js'
import { hitungSubtotal } from '../utils/transaksi.js'

export default function BarisKeranjang({ item, onTambah, onKurang, onHapus }) {
  return (
    <li className="baris-keranjang">
      <div className="baris-info">
        <div className="baris-nama">{item.nama}</div>
        <div className="baris-harga">{formatRupiah(item.harga)}</div>
      </div>
      <div className="baris-jumlah">
        <button type="button" className="tombol-bulat" onClick={onKurang} aria-label={`Kurangi ${item.nama}`}>−</button>
        <span aria-live="polite">{item.jumlah}</span>
        <button type="button" className="tombol-bulat" onClick={onTambah} aria-label={`Tambah ${item.nama}`}>+</button>
      </div>
      <div className="baris-subtotal uang">{formatRupiah(hitungSubtotal(item))}</div>
      <button type="button" className="baris-hapus" onClick={onHapus} aria-label={`Hapus ${item.nama} dari keranjang`}>✕</button>
    </li>
  )
}
