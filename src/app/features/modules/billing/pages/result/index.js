import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { call } from '../../../../../shared/firebase'
import Amount from '../../components/amount'
import ClientLayout from '../../components/client-layout'
import DocumentButton from '../../components/document-button'
import PayButton from '../../components/pay-button'
import Track from '../../components/track'
import { formatLongMoment } from '../../format'

const messages = {
  APPROVED: ['Pago aprobado', 'Recibimos tu pago. ¡Gracias!'],
  PENDING: ['Pago en proceso', 'Tu banco todavía está confirmando el pago. No tienes que pagar de nuevo.'],
  DECLINED: ['Pago rechazado', 'Tu banco o medio de pago no aprobó el cobro. Puedes intentarlo otra vez.'],
  VOIDED: ['Pago anulado', 'Este pago fue anulado.'],
  ERROR: ['El pago no se completó', 'Hubo un problema al procesarlo. Puedes intentarlo otra vez.'],
}

const trackState = { APPROVED: 'paid', PENDING: 'processing' }

const RETRIES = 6

// Wompi devuelve aquí al cliente con ?id=<transacción>
const Result = () => {
  const [params] = useSearchParams()
  const id = params.get('id')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [checks, setChecks] = useState(0)

  const check = useCallback(
    () => call('confirmPayment', { transactionId: id }).then(setResult, (e) => setError(e.message)),
    [id]
  )

  useEffect(() => {
    check()
  }, [check])

  // Mientras el banco confirma, vuelve a consultar durante un rato
  const pending = result?.transactionStatus === 'PENDING'
  useEffect(() => {
    if (!pending || checks >= RETRIES) return undefined
    const timer = setTimeout(() => check().then(() => setChecks((n) => n + 1)), 5000)
    return () => clearTimeout(timer)
  }, [pending, checks, check])

  const [title, detail] = messages[result?.transactionStatus] || messages.ERROR

  const invoice = result?.invoice

  return (
    <ClientLayout>
      <div aria-live="polite">
        {error && (
          <>
            <h1 className="text-3xl font-semibold tracking-tight text-vibranium-100">No pudimos consultar tu pago</h1>
            <p role="alert" className="mt-3 text-vibranium-300">{error}</p>
          </>
        )}
        {!error && !result && <p className="text-vibranium-400">Confirmando tu pago…</p>}
        {!error && result && (
          <>
            <h1 className="text-3xl font-semibold tracking-tight text-vibranium-100 sm:text-4xl">{title}</h1>
            <p className="mt-3 max-w-md text-vibranium-300">{detail}</p>
            <Amount cents={invoice.amountInCents} className="mt-12" />
            <Track animate state={trackState[result.transactionStatus] || 'pending'} className="mt-8" />
            <dl className="mt-6 grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2 text-[15px]">
              <dt className="text-vibranium-400">Concepto</dt>
              <dd className="text-vibranium-100">{invoice.concept}</dd>
              {invoice.paidAt && (
                <>
                  <dt className="text-vibranium-400">Fecha</dt>
                  <dd className="text-vibranium-100">{formatLongMoment(invoice.paidAt)}</dd>
                </>
              )}
              <dt className="text-vibranium-400">Transacción</dt>
              <dd className="break-all text-vibranium-100">{id}</dd>
            </dl>
            {invoice.status === 'paid' && <DocumentButton invoice={invoice} className="mt-8" />}
            {!pending && invoice.status === 'pending' && (
              <PayButton invoice={invoice} className="mt-8 sm:max-w-sm" />
            )}
          </>
        )}
      </div>
      <p className="mt-8 text-[15px]">
        <Link to="/mis-pagos" className="text-link">
          Ver todos mis pagos
        </Link>
      </p>
    </ClientLayout>
  )
}

export default Result
