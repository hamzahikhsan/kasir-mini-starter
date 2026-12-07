import toko from '../config/toko.js'
import { formatRupiah, formatWaktu } from '../utils/rupiah.js'

// Struk seperti kertas kasir. trx = 1 baris dari tabel sales.
export default function Struk({ trx }) {
  return (
    <div className="struk" id="struk-cetak">
      <div className="struk-tengah">
        <div className="struk-toko">{toko.emoji} {toko.nama}</div>
        {toko.alamat && <div>{toko.alamat}</div>}
      </div>
      <div className="struk-garis" />
      <div>{trx.receipt_number}</div>
      <div>{formatWaktu(trx.created_at)}</div>
      {trx.status === 'dibatalkan' && <div className="struk-tengah">*** DIBATALKAN ***</div>}
      <div className="struk-garis" />
      {trx.items.map((i) => (
        <div key={i.produkId}>
          <div>{i.nama}</div>
          <div className="struk-baris">
            <span>{i.jumlah} x {formatRupiah(i.harga)}</span>
            <span>{formatRupiah(i.subtotal)}</span>
          </div>
        </div>
      ))}
      <div className="struk-garis" />
      <div className="struk-baris struk-tebal"><span>TOTAL</span><span>{formatRupiah(trx.total)}</span></div>
      <div className="struk-baris"><span>Bayar ({trx.method})</span><span>{formatRupiah(trx.paid)}</span></div>
      <div className="struk-baris"><span>Kembalian</span><span>{formatRupiah(trx.change)}</span></div>
      <div className="struk-garis" />
      <div className="struk-tengah">Mode Belajar · Data Contoh</div>
      <div className="struk-tengah">Terima kasih! 🙏</div>
    </div>
  )
}
