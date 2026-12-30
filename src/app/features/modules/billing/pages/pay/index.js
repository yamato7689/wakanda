import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { call } from '../../../../../shared/firebase'
import Amount from '../../components/amount'
import Breakdown from '../../components/breakdown'
import ClientLayout from '../../components/client-layout'
import DocumentLink from '../../components/document-link'
import HowItWorks from '../../components/how-it-works'
import PayButton from '../../components/pay-button'
import Track from '../../components/track'
import { dueIn, formatLongDate, formatLongMoment, isLate } from '../../format'

const Detail = ({ invoice }) => {
  if (invoice.status === 'paid') {
    return (
      <p className="text-vibranium-300">
        <span className="font-semibold text-vibranium-100">Pagado</span> el {formatLongMoment(invoice.paidAt)}
      </p>
    )
  }
  if (invoice.status === 'void') {
    return (
      <p className="text-vibranium-300">
        <span className="font-semibold text-vibranium-100">Anulado.</span> No tienes que pagar este cobro.
      </p>
    )
  }
  return (
    <p className="text-vibranium-300">
      <span className={`font-semibold ${isLate(invoice.dueDate) ? 'text-ember-400' : 'text-vibranium-100'}`}>
        {dueIn(invoice.dueDate)}
      </span>
      , el {formatLongDate(invoice.dueDate)}
    </p>
  )
}

// Página a la que llega el cliente desde el link del correo
const Pay = () => {
  const { token } = useParams()
  const [invoice, setInvoice] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    call('getInvoice', { token }).then(setInvoice, (e) => setError(e.message))
  }, [token])

  const allPayments = (
    <Link to="/mis-pagos" className="text-link">
      Ver todos mis pagos
    </Link>
  )

  if (!invoice) {
    return (
      <ClientLayout>
        {error ? (
          <>
            <h1 className="text-3xl font-semibold tracking-tight text-vibranium-100">No pudimos abrir este cobro</h1>
            <p role="alert" className="mt-3 text-vibranium-300">{error}</p>
            <p className="mt-8">{allPayments}</p>
          </>
        ) : (
          <p role="status" className="text-vibranium-400">Buscando tu cobro…</p>
        )}
      </ClientLayout>
    )
  }

  const pending = invoice.status === 'pending'
  return (
    <ClientLayout aside={pending && <HowItWorks />}>
      <h1 className="text-xl text-vibranium-200 sm:text-2xl">{invoice.concept}</h1>
      <Amount cents={invoice.amountInCents} className="mt-4" />
      {invoice.status !== 'void' && <Track state={invoice.status} className="mt-8" />}
      <div className="mt-5">
        <Detail invoice={invoice} />
      </div>
      <Breakdown lines={invoice.lines} className="mt-8 sm:max-w-sm" />
      {pending && <PayButton invoice={invoice} className="mt-8 sm:max-w-sm" />}
      <DocumentLink invoice={invoice} className="mt-6" />
      <div className="mt-8 space-y-2 text-[15px] text-vibranium-300">
        {pending && <p>¿Tienes dudas con este cobro? Responde al mensaje donde recibiste el link.</p>}
        <p>{allPayments}</p>
      </div>
    </ClientLayout>
  )
}

export default Pay
