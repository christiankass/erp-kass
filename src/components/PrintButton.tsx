"use client"

export default function PrintButton() {
  return (
    <button onClick={() => window.print()} className="btn btn-primary no-print" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      🖨️ Imprimer / PDF
    </button>
  )
}
