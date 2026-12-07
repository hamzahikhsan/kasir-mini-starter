import { useState } from 'react'
import BarisKeranjang from '../components/BarisKeranjang.jsx'
import KartuProduk from '../components/KartuProduk.jsx'
import KeadaanKosong from '../components/KeadaanKosong.jsx'
import PanelTotal from '../components/PanelTotal.jsx'
import { formatRupiah } from '../utils/rupiah.js'
import { bacaUangBulat, hitungTotal } from '../utils/transaksi.js'

// onSimpanTransaksi(bayar) adalah fungsi async dari App.jsx; melempar Error kalau gagal.
export default function HalamanKasir({ produk, keranjang, onUbahKeranjang, onSimpanTransaksi, tampilkanToast }) {
  const [cari, setCari] = useState('')
  const [bayar, setBayar] = useState('')
  const [sedangMenyimpan, setSedangMenyimpan] = useState(false)
  const [pesanError, setPesanError] = useState('')
  const [panelTerbuka, setPanelTerbuka] = useState(false) // khusus layar HP

  const total = hitungTotal(keranjang)
  const jumlahItem = keranjang.reduce((n, i) => n + i.jumlah, 0)
  const kataCari = cari.trim().toLowerCase()
  const produkAktif = produk.filter((p) => p.is_active)
  const produkTampil = produkAktif.filter((p) => p.name.toLowerCase().includes(kataCari))

  // Bonus stok: jumlah di keranjang tidak boleh melebihi stok.
  // Produk yang tidak ditemukan / nonaktif tidak boleh masuk keranjang.
  function cukupStok(produkId, jumlahBaru) {
    const p = produkAktif.find((x) => x.id === produkId)
    if (!p) return false
    if (p.stock == null || jumlahBaru <= p.stock) return true
    tampilkanToast(`Stok ${p.name} tinggal ${p.stock}`, 'bahaya')
    return false
  }

  function tambahKeKeranjang(p) {
    const ada = keranjang.find((i) => i.produkId === p.id)
    if (!cukupStok(p.id, (ada ? ada.jumlah : 0) + 1)) return
    if (ada) {
      onUbahKeranjang(keranjang.map((i) => (i.produkId === p.id ? { ...i, jumlah: i.jumlah + 1 } : i)))
    } else {
      onUbahKeranjang([...keranjang, { produkId: p.id, nama: p.name, harga: p.price, jumlah: 1 }])
    }
  }

  function ubahJumlah(produkId, perubahan) {
    const item = keranjang.find((i) => i.produkId === produkId)
    if (perubahan > 0 && !cukupStok(produkId, item.jumlah + perubahan)) return
    onUbahKeranjang(
      keranjang
        .map((i) => (i.produkId === produkId ? { ...i, jumlah: i.jumlah + perubahan } : i))
        .filter((i) => i.jumlah > 0),
    )
  }

  function hapusDariKeranjang(produkId) {
    onUbahKeranjang(keranjang.filter((i) => i.produkId !== produkId))
  }

  async function simpan() {
    const bayarAngka = bacaUangBulat(bayar)
    if (sedangMenyimpan || bayarAngka === null || bayarAngka < total || keranjang.length === 0) return
    setSedangMenyimpan(true)
    setPesanError('')
    try {
      await onSimpanTransaksi(bayarAngka)
      setBayar('')
      setPanelTerbuka(false)
    } catch (err) {
      setPesanError(err.message)
    } finally {
      setSedangMenyimpan(false)
    }
  }

  return (
    <section className="kasir">
      <div className="kasir-produk">
        <input
          type="search"
          className="kolom-cari"
          value={cari}
          onChange={(e) => setCari(e.target.value)}
          placeholder="🔍 Cari produk…"
          aria-label="Cari produk"
        />
        {produkTampil.length === 0 ? (
          <KeadaanKosong
            emoji="🔍"
            judul={produkAktif.length === 0 ? 'Belum ada produk aktif' : 'Produk tidak ditemukan'}
            keterangan={produkAktif.length === 0 ? 'Tambahkan produk di tab Produk.' : 'Coba kata lain.'}
          />
        ) : (
          <div className="grid-produk">
            {produkTampil.map((p) => (
              <KartuProduk key={p.id} produk={p} onKlik={tambahKeKeranjang} />
            ))}
          </div>
        )}
      </div>

      <aside className={`kasir-keranjang ${panelTerbuka ? 'terbuka' : ''}`} aria-label="Keranjang">
        <div className="keranjang-kepala">
          <h2>🛒 Keranjang</h2>
          <button type="button" className="modal-tutup tutup-hp" onClick={() => setPanelTerbuka(false)} aria-label="Tutup keranjang">✕</button>
        </div>
        {keranjang.length === 0 ? (
          <KeadaanKosong emoji="🛒" judul="Keranjang masih kosong" keterangan="Klik produk untuk menambahkan." />
        ) : (
          <ul className="daftar-keranjang">
            {keranjang.map((item) => (
              <BarisKeranjang
                key={item.produkId}
                item={item}
                onTambah={() => ubahJumlah(item.produkId, 1)}
                onKurang={() => ubahJumlah(item.produkId, -1)}
                onHapus={() => hapusDariKeranjang(item.produkId)}
              />
            ))}
          </ul>
        )}
        <PanelTotal
          total={total}
          bayar={bayar}
          onUbahBayar={setBayar}
          onSimpan={simpan}
          sedangMenyimpan={sedangMenyimpan}
          pesanError={pesanError}
        />
      </aside>

      {/* Bar bawah: hanya tampil di layar HP */}
      <button type="button" className="bar-keranjang" onClick={() => setPanelTerbuka(true)}>
        <span>🛒 {jumlahItem} item</span>
        <span className="uang">{formatRupiah(total)}</span>
        <span className="bar-bayar">Bayar ›</span>
      </button>
    </section>
  )
}
