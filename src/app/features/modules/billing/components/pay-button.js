import { useState } from 'react'
import { call } from '../../../../shared/firebase'
import { formatMoney } from '../format'

const PayButton = ({ invoice, className = '' }) => {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const pay = async () => {
    setBusy(true)
    setError('')
    try {
      const { url } = await call('createCheckout', { token: invoice.payToken })
      window.location.assign(url)
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }

  return (
    <div className={className}>
      <button className="btn-primary h-14 w-full px-6 text-base disabled:opacity-60" onClick={pay} disabled={busy}>
        {busy ? 'Abriendo Wompi…' : `Pagar ${formatMoney(invoice.amountInCents)}`}
      </button>
      {error && (
        <p role="alert" className="mt-3 text-sm text-ember-400">
          {error}
        </p>
      )}
    </div>
  )
}

export default PayButton
