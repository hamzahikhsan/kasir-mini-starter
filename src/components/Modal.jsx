import { useEffect } from 'react'

export default function Modal({ judul, onTutup, children }) {
  useEffect(() => {
    function tekanTombol(e) {
      if (e.key === 'Escape') onTutup()
    }
    window.addEventListener('keydown', tekanTombol)
    return () => window.removeEventListener('keydown', tekanTombol)
  }, [onTutup])

  return (
    <div className="modal-latar" onClick={onTutup}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={judul} onClick={(e) => e.stopPropagation()}>
        <div className="modal-kepala">
          <h2>{judul}</h2>
          <button type="button" className="modal-tutup" onClick={onTutup} aria-label="Tutup">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
