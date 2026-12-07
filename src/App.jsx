import { useCallback, useEffect, useState } from 'react'
import KeadaanError from './components/KeadaanError.jsx'
import KeadaanMemuat from './components/KeadaanMemuat.jsx'
import LabelMode from './components/LabelMode.jsx'
import Toast from './components/Toast.jsx'
import Tombol from './components/Tombol.jsx'
import toko from './config/toko.js'
import {
  ambilProduk,
  ambilTransaksi,
  keluar,
  nonaktifkanProduk,
  seedProdukAwal,
  simpanTransaksi,
  tambahProduk,
  ubahProduk,
} from './data/penyimpanan.js'
import produkAwal from './data/produkAwal.js'
import { formatRupiah } from './utils/rupiah.js'
import HalamanKasir from './pages/HalamanKasir.jsx'
import HalamanProduk from './pages/HalamanProduk.jsx'
import HalamanRiwayat from './pages/HalamanRiwayat.jsx'
import { buatPayloadTransaksi, sinkronkanKeranjang } from './utils/transaksi.js'

async function ambilDataToko() {
  await seedProdukAwal(produkAwal)
  const [produk, transaksi] = await Promise.all([ambilProduk({ hanyaAktif: false }), ambilTransaksi()])
  return { produk, transaksi }
}

const TAB = [
  { id: 'kasir', label: 'Kasir', emoji: '🧾' },
  { id: 'produk', label: 'Produk', emoji: '📦' },
  { id: 'riwayat', label: 'Riwayat', emoji: '🕘' },
]

// App hanya tampil kalau sudah login (lihat components/GerbangMasuk.jsx).
export default function App({ sesi }) {
  const [halamanAktif, setHalamanAktif] = useState('kasir')
  const [produk, setProduk] = useState([])
  const [transaksi, setTransaksi] = useState([])
  const [keranjang, setKeranjang] = useState([]) // disimpan di sini supaya tidak hilang saat pindah tab
  const [sedangMemuat, setSedangMemuat] = useState(true)
  const [errorMuat, setErrorMuat] = useState('')
  const [toast, setToast] = useState(null)

  // Warna toko dari config/toko.js dipasang ke variabel CSS.
  useEffect(() => {
    const akar = document.documentElement.style
    akar.setProperty('--warna-utama', toko.warnaUtama)
    akar.setProperty('--warna-aksen', toko.warnaAksen)
    akar.setProperty('--teks-pada-utama', toko.teksPadaUtama)
    document.title = `${toko.nama} · Kasir`
  }, [])

  const tampilkanToast = useCallback((pesan, jenis = 'sukses') => setToast({ pesan, jenis, id: Date.now() }), [])
  const tutupToast = useCallback(() => setToast(null), [])

  // Ambil data dari database. Akun baru otomatis diisi produk contoh.
  // `percobaan` bertambah saat tombol "Coba Lagi" diklik, sehingga data diambil ulang.
  const [percobaan, setPercobaan] = useState(0)
  useEffect(() => {
    let masihAktif = true
    ambilDataToko()
      .then((data) => {
        if (!masihAktif) return
        setProduk(data.produk)
        setTransaksi(data.transaksi)
      })
      .catch((err) => masihAktif && setErrorMuat(err.message))
      .finally(() => masihAktif && setSedangMemuat(false))
    return () => {
      masihAktif = false
    }
  }, [percobaan])

  function cobaLagi() {
    setSedangMemuat(true)
    setErrorMuat('')
    setPercobaan((n) => n + 1)
  }

  // Ganti 1 produk di daftar dengan versi terbaru dari database,
  // lalu sesuaikan keranjang supaya nama/harga di keranjang tidak basi.
  function gantiSatuProduk(baru) {
    const daftarBaru = produk.map((p) => (p.id === baru.id ? baru : p))
    setProduk(daftarBaru)
    setKeranjang((k) => sinkronkanKeranjang(k, daftarBaru))
  }

  async function tambah(data) {
    const baru = await tambahProduk(data)
    setProduk((lama) => [baru, ...lama])
    tampilkanToast(`${baru.name} ditambahkan`)
  }

  async function ubah(id, data) {
    const baru = await ubahProduk(id, data)
    gantiSatuProduk(baru)
    tampilkanToast(`${baru.name} diubah`)
  }

  async function aturAktif(p, aktif) {
    const baru = await nonaktifkanProduk(p.id, aktif)
    gantiSatuProduk(baru)
    tampilkanToast(aktif ? `${baru.name} aktif lagi` : `${baru.name} dinonaktifkan`)
  }

  // Dipanggil halaman Kasir. Kalau gagal, Error dilempar ke halaman Kasir untuk ditampilkan.
  async function simpan(bayar) {
    const payload = buatPayloadTransaksi({ keranjang, bayar, daftarTrx: transaksi })
    const trx = await simpanTransaksi(payload)
    setTransaksi((lama) => [trx, ...lama])
    setKeranjang([])
    tampilkanToast(`Transaksi ${trx.receipt_number} tersimpan · kembalian ${formatRupiah(trx.change)}`)
  }

  let isi
  if (sedangMemuat) isi = <KeadaanMemuat teks="Mengambil data tokomu…" />
  else if (errorMuat) isi = <KeadaanError judul="Data gagal dimuat" pesan={errorMuat} onCobaLagi={cobaLagi} />
  else if (halamanAktif === 'produk') isi = <HalamanProduk produk={produk} onTambah={tambah} onUbah={ubah} onAturAktif={aturAktif} />
  else if (halamanAktif === 'kasir') isi = <HalamanKasir produk={produk} keranjang={keranjang} onUbahKeranjang={setKeranjang} onSimpanTransaksi={simpan} />
  else isi = <HalamanRiwayat transaksi={transaksi} />

  return (
    <div className="aplikasi">
      <header className="header">
        <div className="header-toko">
          <span className="header-emoji" aria-hidden="true">{toko.emoji}</span>
          <span className="header-nama">{toko.nama}</span>
          <LabelMode />
        </div>
        <nav className="tab" aria-label="Menu utama">
          {TAB.map((t) => (
            <button
              key={t.id}
              type="button"
              className="tab-item"
              aria-current={halamanAktif === t.id ? 'page' : undefined}
              onClick={() => setHalamanAktif(t.id)}
            >
              <span aria-hidden="true">{t.emoji}</span> {t.label}
            </button>
          ))}
        </nav>
        <div className="header-akun">
          <span className="header-email">{sesi.user.email}</span>
          <Tombol varian="sekunder" onClick={() => keluar().catch((err) => tampilkanToast(err.message, 'bahaya'))}>
            Keluar
          </Tombol>
        </div>
      </header>

      <main className="isi">{isi}</main>

      {toast && <Toast key={toast.id} pesan={toast.pesan} jenis={toast.jenis} onSelesai={tutupToast} />}
    </div>
  )
}
