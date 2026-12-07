// formatRupiah(12500) → "Rp 12.500"
export function formatRupiah(angka) {
  const n = Math.round(Number(angka) || 0)
  const tanda = n < 0 ? '-' : ''
  return `${tanda}Rp ${Math.abs(n).toLocaleString('id-ID')}`
}

// formatWaktu("2026-12-27T12:45:10.000Z") → "27 Des 2026, 19.45" (waktu lokal)
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
export function formatWaktu(iso) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  const jam = String(d.getHours()).padStart(2, '0')
  const menit = String(d.getMinutes()).padStart(2, '0')
  return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}, ${jam}.${menit}`
}
