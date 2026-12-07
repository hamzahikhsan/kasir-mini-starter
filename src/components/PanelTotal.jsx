import { formatRupiah } from '../utils/rupiah.js'
import { bacaUangBulat, hitungKembalian } from '../utils/transaksi.js'
import Tombol from './Tombol.jsx'

const UANG_CEPAT = [10000, 20000, 50000, 100000]

// bayar = teks isian "Uang diterima" (string). Dibaca dengan bacaUangBulat().
export default function PanelTotal({ total, bayar, onUbahBayar, onSimpan, sedangMenyimpan, pesanError }) {
  const bayarAngka = bacaUangBulat(bayar)
  const keranjangKosong = total === 0
  const bayarTidakValid = bayar.trim() !== '' && bayarAngka === null
  const selisih = bayarAngka === null ? null : hitungKembalian(total, bayarAngka)
  const uangKurang = selisih !== null && selisih < 0
  const bisaSimpan = !keranjangKosong && selisih !== null && !uangKurang

  return (
    <div className="panel-total">
      <div className="total-baris">
        <span>TOTAL</span>
        <span className="total-angka uang">{formatRupiah(total)}</span>
      </div>

      <label className="label-bayar">
        Uang diterima
        <input
          type="text"
          inputMode="numeric"
          value={bayar}
          onChange={(e) => onUbahBayar(e.target.value)}
          placeholder="0"
          disabled={keranjangKosong || sedangMenyimpan}
        />
      </label>

      <div className="uang-cepat">
        <Tombol varian="sekunder" onClick={() => onUbahBayar(String(total))} disabled={keranjangKosong || sedangMenyimpan}>Uang pas</Tombol>
        {UANG_CEPAT.map((n) => (
          <Tombol key={n} varian="sekunder" onClick={() => onUbahBayar(String(n))} disabled={keranjangKosong || sedangMenyimpan}>
            {n / 1000}rb
          </Tombol>
        ))}
      </div>

      {!keranjangKosong && bayarTidakValid && <p className="pesan-error">Uang harus angka bulat tanpa koma, contoh 20000.</p>}
      {!keranjangKosong && uangKurang && <p className="pesan-error">Uang kurang {formatRupiah(-selisih)}</p>}
      {!keranjangKosong && selisih !== null && !uangKurang && (
        <div className="total-baris kembalian">
          <span>Kembalian</span>
          <span className="uang">{formatRupiah(selisih)}</span>
        </div>
      )}
      {pesanError && <p className="pesan-error">{pesanError}</p>}

      <Tombol besar onClick={onSimpan} disabled={!bisaSimpan} sedangMemuat={sedangMenyimpan}>
        Simpan Transaksi
      </Tombol>
    </div>
  )
}
