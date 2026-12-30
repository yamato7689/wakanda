import { useState } from 'react'
import { downloadAsClient } from '../download'

// Descarga la cuenta de cobro en PDF. No aparece si todavía no se puede generar.
const DocumentButton = ({ invoice, label = 'Descargar cuenta de cobro', className = '' }) => {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  if (!invoice.document) return null

  const download = async () => {
    setBusy(true)
    setError('')
    try {
      await downloadAsClient(invoice)
    } catch (e) {
      setError(e.message)
    }
    setBusy(false)
  }

  return (
    <div className={className}>
      <button
        className="text-link text-[15px] disabled:opacity-60"
        aria-label={`Descargar cuenta de cobro: ${invoice.concept}`}
        onClick={download}
        disabled={busy}
      >
        {busy ? 'Preparando el PDF…' : label}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-ember-400">
          {error}
        </p>
      )}
    </div>
  )
}

export default DocumentButton
