import { useState } from 'react'
import { call } from '../../../../shared/firebase'

const PayButton = ({ payToken, className = '' }) => {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const pay = async () => {
    setBusy(true)
    setError('')
    try {
      const { url } = await call('createCheckout', { token: payToken })
      window.location.assign(url)
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }

  return (
    <div className={className}>
      <button className="btn-primary w-full disabled:opacity-50" onClick={pay} disabled={busy}>
        {busy ? 'Abriendo Wompi…' : 'Pagar'}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-ember-400">
          {error}
        </p>
      )}
    </div>
  )
}

export default PayButton
