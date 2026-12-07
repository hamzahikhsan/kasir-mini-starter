import { useEffect } from 'react'

// jenis: "sukses" | "bahaya"
export default function Toast({ pesan, jenis = 'sukses', onSelesai }) {
  useEffect(() => {
    const timer = setTimeout(onSelesai, 3000)
    return () => clearTimeout(timer)
  }, [pesan, onSelesai])

  return (
    <div className={`toast toast-${jenis}`} role="status">
      {jenis === 'sukses' ? '✅' : '⚠️'} {pesan}
    </div>
  )
}
