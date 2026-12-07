// warna: "netral" | "sukses" | "bahaya" | "peringatan" | "info"
export default function Badge({ warna = 'netral', children }) {
  return <span className={`badge badge-${warna}`}>{children}</span>
}
