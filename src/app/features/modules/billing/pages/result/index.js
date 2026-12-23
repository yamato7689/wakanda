import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { call } from '../../../../../shared/firebase'
import ClientLayout from '../../components/client-layout'
import PayButton from '../../components/pay-button'
import { formatMoney } from '../../format'

const messages = {
  APPROVED: ['Pago aprobado', 'Recibimos tu pago. ¡Gracias!'],
  PENDING: ['Pago en proceso', 'Tu banco todavía está confirmando el pago. No tienes que pagar de nuevo.'],
  DECLINED: ['Pago rechazado', 'Tu banco o medio de pago no aprobó el cobro. Puedes intentarlo otra vez.'],
  VOIDED: ['Pago anulado', 'Este pago fue anulado.'],
  ERROR: ['El pago no se completó', 'Hubo un problema al procesarlo. Puedes intentarlo otra vez.'],
}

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

  return (
    <ClientLayout>
      <div className="panel p-6 text-center" aria-live="polite">
        {error && <p role="alert" className="text-vibranium-300">{error}</p>}
        {!error && !result && <p className="text-vibranium-400">Confirmando tu pago…</p>}
        {!error && result && (
          <>
            <h1 className="text-xl font-semibold tracking-tight text-vibranium-100">{title}</h1>
            <p className="mt-2 text-vibranium-400">{detail}</p>
            <p className="mt-6 text-sm text-vibranium-300">
              {result.invoice.concept} · {formatMoney(result.invoice.amountInCents)}
            </p>
            {!pending && result.invoice.status === 'pending' && (
              <PayButton payToken={result.invoice.payToken} className="mt-6" />
            )}
          </>
        )}
      </div>
      <Link to="/mis-pagos" className="mt-6 block text-center text-sm text-vibranium-400 hover:text-vibranium-100">
        Ver todos mis pagos
      </Link>
    </ClientLayout>
  )
}

export default Result
