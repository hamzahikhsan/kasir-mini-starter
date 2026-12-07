import { useState } from 'react'
import Badge from '../components/Badge.jsx'
import KeadaanKosong from '../components/KeadaanKosong.jsx'
import Modal from '../components/Modal.jsx'
import Struk from '../components/Struk.jsx'
import Tombol from '../components/Tombol.jsx'
import { formatRupiah, formatWaktu } from '../utils/rupiah.js'

// transaksi = daftar baris tabel sales, terbaru di atas.
export default function HalamanRiwayat({ transaksi }) {
  const [dipilih, setDipilih] = useState(null)

  return (
    <section className="halaman">
      <div className="halaman-kepala">
        <h1>Riwayat</h1>
      </div>

      {transaksi.length === 0 ? (
        <KeadaanKosong emoji="🧾" judul="Belum ada transaksi" keterangan="Transaksi yang disimpan di halaman Kasir akan muncul di sini." />
      ) : (
        <ul className="daftar-riwayat">
          {transaksi.map((t) => (
            <li key={t.id}>
              <button type="button" className="baris-riwayat" onClick={() => setDipilih(t)}>
                <div>
                  <div className="riwayat-nomor">{t.receipt_number}</div>
                  <div className="riwayat-waktu">
                    {formatWaktu(t.created_at)} · {t.items.reduce((n, i) => n + i.jumlah, 0)} item
                  </div>
                </div>
                <div className="riwayat-kanan">
                  {t.status === 'dibatalkan' && <Badge warna="bahaya">Dibatalkan</Badge>}
                  <span className="uang">{formatRupiah(t.total)}</span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      {dipilih && (
        <Modal judul="Detail transaksi" onTutup={() => setDipilih(null)}>
          <Struk trx={dipilih} />
          <div className="form-aksi">
            <Tombol varian="sekunder" onClick={() => setDipilih(null)}>Tutup</Tombol>
          </div>
        </Modal>
      )}
    </section>
  )
}
