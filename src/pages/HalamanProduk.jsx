import { useState } from 'react'
import KartuProduk from '../components/KartuProduk.jsx'
import KeadaanKosong from '../components/KeadaanKosong.jsx'
import Modal from '../components/Modal.jsx'
import Tombol from '../components/Tombol.jsx'

const FORM_KOSONG = { nama: '', harga: '', kategori: '', emoji: '', stok: '' }

// onTambah, onUbah, onAturAktif adalah fungsi async dari App.jsx.
// Kalau gagal, mereka melempar Error dengan pesan ramah yang kita tampilkan di form.
export default function HalamanProduk({ produk, onTambah, onUbah, onAturAktif }) {
  const [form, setForm] = useState(null) // null = modal tertutup
  const [idDiubah, setIdDiubah] = useState(null)
  const [pesanError, setPesanError] = useState('')
  const [sedangMenyimpan, setSedangMenyimpan] = useState(false)
  const [akanDinonaktifkan, setAkanDinonaktifkan] = useState(null)
  const [errorDaftar, setErrorDaftar] = useState('')

  const produkAktif = produk.filter((p) => p.is_active)
  const produkNonaktif = produk.filter((p) => !p.is_active)

  function bukaTambah() {
    setForm(FORM_KOSONG)
    setIdDiubah(null)
    setPesanError('')
  }

  function bukaUbah(p) {
    setForm({ nama: p.name, harga: String(p.price), kategori: p.category || '', emoji: p.emoji || '', stok: p.stock == null ? '' : String(p.stock) })
    setIdDiubah(p.id)
    setPesanError('')
  }

  async function simpan(e) {
    e.preventDefault()
    const nama = form.nama.trim()
    const harga = Number(form.harga)
    if (!nama) return setPesanError('Nama produk belum diisi.')
    if (!Number.isInteger(harga) || harga <= 0) return setPesanError('Harga harus angka bulat lebih dari 0, contoh 3500.')

    const stokTeks = form.stok.trim()
    const stok = stokTeks === '' ? null : Number(stokTeks)
    if (stok !== null && (!Number.isInteger(stok) || stok < 0)) return setPesanError('Stok harus angka bulat 0 atau lebih, atau dikosongkan.')

    const data = { nama, harga, kategori: form.kategori.trim() || 'Lainnya', emoji: form.emoji.trim() || '📦', stok }
    setSedangMenyimpan(true)
    try {
      if (idDiubah) await onUbah(idDiubah, data)
      else await onTambah(data)
      setForm(null)
    } catch (err) {
      setPesanError(err.message)
    } finally {
      setSedangMenyimpan(false)
    }
  }

  async function aktifkanLagi(p) {
    setErrorDaftar('')
    try {
      await onAturAktif(p, true)
    } catch (err) {
      setErrorDaftar(err.message)
    }
  }

  async function nonaktifkan() {
    setSedangMenyimpan(true)
    try {
      await onAturAktif(akanDinonaktifkan, false)
      setAkanDinonaktifkan(null)
    } catch (err) {
      setPesanError(err.message)
    } finally {
      setSedangMenyimpan(false)
    }
  }

  return (
    <section className="halaman">
      <div className="halaman-kepala">
        <h1>Produk</h1>
        <Tombol onClick={bukaTambah}>+ Tambah produk</Tombol>
      </div>

      {produkAktif.length === 0 ? (
        <KeadaanKosong emoji="📦" judul="Belum ada produk aktif" keterangan="Tambahkan produk pertamamu dulu.">
          <Tombol onClick={bukaTambah}>+ Tambah produk</Tombol>
        </KeadaanKosong>
      ) : (
        <div className="grid-produk">
          {produkAktif.map((p) => (
            <KartuProduk
              key={p.id}
              produk={p}
              aksi={
                <>
                  <Tombol varian="sekunder" onClick={() => bukaUbah(p)}>Ubah</Tombol>
                  <Tombol varian="hantu" onClick={() => { setPesanError(''); setAkanDinonaktifkan(p) }}>Nonaktifkan</Tombol>
                </>
              }
            />
          ))}
        </div>
      )}

      {produkNonaktif.length > 0 && (
        <>
          <h2 className="subjudul">Nonaktif ({produkNonaktif.length})</h2>
          {errorDaftar && <p className="pesan-error">{errorDaftar}</p>}
          <div className="grid-produk">
            {produkNonaktif.map((p) => (
              <KartuProduk
                key={p.id}
                produk={p}
                aksi={<Tombol varian="sekunder" onClick={() => aktifkanLagi(p)}>Aktifkan lagi</Tombol>}
              />
            ))}
          </div>
        </>
      )}

      {form && (
        <Modal judul={idDiubah ? 'Ubah produk' : 'Tambah produk'} onTutup={() => setForm(null)}>
          <form className="form" onSubmit={simpan}>
            <label>
              Nama produk
              <input value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} placeholder="Indomie Goreng" autoFocus />
            </label>
            <label>
              Harga (rupiah, tanpa titik)
              <input type="number" inputMode="numeric" min="1" step="1" value={form.harga} onChange={(e) => setForm({ ...form, harga: e.target.value })} placeholder="3500" />
            </label>
            <div className="form-baris">
              <label>
                Kategori
                <input value={form.kategori} onChange={(e) => setForm({ ...form, kategori: e.target.value })} placeholder="Makanan" />
              </label>
              <label>
                Emoji
                <input value={form.emoji} onChange={(e) => setForm({ ...form, emoji: e.target.value })} placeholder="🍜" />
              </label>
            </div>
            <label>
              Stok (kosongkan kalau tidak dihitung)
              <input type="number" inputMode="numeric" min="0" step="1" value={form.stok} onChange={(e) => setForm({ ...form, stok: e.target.value })} placeholder="20" />
            </label>
            {pesanError && <p className="pesan-error">{pesanError}</p>}
            <div className="form-aksi">
              <Tombol varian="sekunder" onClick={() => setForm(null)}>Batal</Tombol>
              <Tombol type="submit" sedangMemuat={sedangMenyimpan}>Simpan</Tombol>
            </div>
          </form>
        </Modal>
      )}

      {akanDinonaktifkan && (
        <Modal judul="Nonaktifkan produk?" onTutup={() => setAkanDinonaktifkan(null)}>
          <p>
            <strong>{akanDinonaktifkan.name}</strong> tidak akan tampil di Kasir. Produk tidak dihapus, jadi riwayat penjualan tetap utuh dan
            kamu bisa mengaktifkannya lagi.
          </p>
          {pesanError && <p className="pesan-error">{pesanError}</p>}
          <div className="form-aksi">
            <Tombol varian="sekunder" onClick={() => setAkanDinonaktifkan(null)}>Batal</Tombol>
            <Tombol varian="bahaya" onClick={nonaktifkan} sedangMemuat={sedangMenyimpan}>Ya, nonaktifkan</Tombol>
          </div>
        </Modal>
      )}
    </section>
  )
}
