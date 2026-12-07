// varian: "utama" | "aksen" | "sekunder" | "bahaya" | "hantu"
// sedangMemuat: tombol terkunci & menampilkan teksMemuat (mencegah klik ganda saat menyimpan).
export default function Tombol({
  varian = 'utama',
  besar = false,
  sedangMemuat = false,
  teksMemuat = 'Menyimpan…',
  className = '',
  type = 'button',
  disabled,
  children,
  ...props
}) {
  const kelas = ['tombol', `tombol-${varian}`, besar ? 'tombol-besar' : '', className].filter(Boolean).join(' ')
  return (
    <button type={type} className={kelas} disabled={disabled || sedangMemuat} aria-busy={sedangMemuat || undefined} {...props}>
      {sedangMemuat ? teksMemuat : children}
    </button>
  )
}
