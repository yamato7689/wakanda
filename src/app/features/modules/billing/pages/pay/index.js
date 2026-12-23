import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { call } from '../../../../../shared/firebase'
import ClientLayout from '../../components/client-layout'
import PayButton from '../../components/pay-button'
import Status from '../../components/status'
import { formatDate, formatMoment, formatMoney } from '../../format'

// Página a la que llega el cliente desde el link del correo
const Pay = () => {
  const { token } = useParams()
  const [invoice, setInvoice] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    call('getInvoice', { token }).then(setInvoice, (e) => setError(e.message))
  }, [token])

  return (
    <ClientLayout>
      {error && <p role="alert" className="text-center text-vibranium-300">{error}</p>}
      {!error && !invoice && <p className="text-center text-vibranium-400">Cargando…</p>}
      {invoice && (
        <div className="panel p-6">
          <Status invoice={invoice} />
          <h1 className="mt-2 text-lg font-medium text-vibranium-100">{invoice.concept}</h1>
          <p className="mt-4 text-3xl font-semibold tracking-tight text-vibranium-100">
            {formatMoney(invoice.amountInCents)}
          </p>
          <p className="mt-1 text-sm text-vibranium-400">
            {invoice.status === 'paid'
              ? `Pagado el ${formatMoment(invoice.paidAt)}`
              : invoice.status === 'void'
              ? 'Este cobro fue anulado. No tienes que pagarlo.'
              : `Fecha límite: ${formatDate(invoice.dueDate)}`}
          </p>
          {invoice.status === 'pending' && <PayButton payToken={invoice.payToken} className="mt-6" />}
        </div>
      )}
      <Link to="/mis-pagos" className="mt-6 block text-center text-sm text-vibranium-400 hover:text-vibranium-100">
        Ver todos mis pagos
      </Link>
    </ClientLayout>
  )
}

export default Pay
