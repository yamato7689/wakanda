import { Link, Navigate, useLocation } from 'react-router-dom'
import { SessionProvider, useSession } from '../../../../../shared/session'
import Amount from '../../components/amount'
import Breakdown from '../../components/breakdown'
import ClientLayout from '../../components/client-layout'
import DocumentButton from '../../components/document-button'
import PayButton from '../../components/pay-button'
import Track from '../../components/track'
import { dueIn, formatLongDate, formatMoment, formatMoney, isLate } from '../../format'

const Portal = () => {
  const session = useSession()
  const { state } = useLocation()
  if (session.status === 'out') return <Navigate to="/login?next=/mis-pagos" replace />

  const logout = session.status !== 'loading' && (
    <button className="btn-ghost" onClick={session.logout}>
      Salir
    </button>
  )
  const homeLink = session.family && (
    <Link to="/" className="text-link mt-4 inline-block text-[15px]">
      Ir a Wakanda
    </Link>
  )
  if (session.status !== 'in') {
    return (
      <ClientLayout actions={logout}>
        <p role="status" className="text-vibranium-400">{session.message || 'Buscando tus pagos…'}</p>
      </ClientLayout>
    )
  }

  // La familia entra siempre a sus módulos; si alguien también es cliente,
  // puede abrir esta página después de iniciar sesión
  if (session.family && (state?.fromLogin || !session.customer)) return <Navigate to="/" replace />

  // Con las funciones anteriores a este cambio, `customer` no viene
  if (session.customer === false) {
    return (
      <ClientLayout actions={logout}>
        <div className="max-w-md">
          <h1 className="text-3xl font-semibold tracking-tight text-vibranium-100">
            {session.google ? 'Esta cuenta no tiene acceso a pagos' : 'Entra con Google para ver tus pagos'}
          </h1>
          <p className="mt-3 text-vibranium-300">
            Entraste como {session.email}.
            {session.google && ' Usa la cuenta autorizada o pide que autoricen esta.'}
          </p>
          <button className="btn-primary mt-8 h-14 w-full px-6 text-base sm:w-auto" onClick={session.logout}>
            {session.google ? 'Entrar con otra cuenta' : 'Entrar con Google'}
          </button>
        </div>
      </ClientLayout>
    )
  }

  const pending = session.invoices
    .filter((i) => i.status === 'pending')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  const paid = session.invoices.filter((i) => i.status === 'paid')
  const total = pending.reduce((sum, i) => sum + i.amountInCents, 0)

  const history = paid.length > 0 && (
    <>
      <h2 className="font-semibold text-vibranium-100">Pagos hechos</h2>
      <ul className="mt-2 divide-y divide-onyx-700">
        {paid.map((i) => (
          <li key={i.payToken} className="flex items-baseline gap-4 py-3.5 text-[15px]">
            <div className="min-w-0 flex-1">
              <p className="text-vibranium-200">{i.concept}</p>
              <p className="mt-0.5 text-sm text-vibranium-400">{formatMoment(i.paidAt)}</p>
              <DocumentButton invoice={i} label="Cuenta de cobro" className="mt-1" />
            </div>
            <span className="text-vibranium-200">{formatMoney(i.amountInCents)}</span>
          </li>
        ))}
      </ul>
    </>
  )

  return (
    <ClientLayout actions={logout} aside={history}>
      <h1 className="text-3xl font-semibold tracking-tight text-vibranium-100 sm:text-4xl">
        {pending.length === 0
          ? 'Estás al día'
          : pending.length === 1
          ? 'Tienes un pago pendiente'
          : `Tienes ${pending.length} pagos pendientes`}
      </h1>
      {pending.length !== 1 && (
        <p className="mt-3 text-vibranium-300">
          {pending.length === 0
            ? 'Cuando haya un cobro nuevo te llegará por correo.'
            : `En total suman ${formatMoney(total)}.`}
        </p>
      )}
      {pending.length === 0 && <Track state="paid" className="mt-10" />}

      <ul className="mt-12 space-y-14">
        {pending.map((i) => (
          <li key={i.payToken}>
            <h2 className="text-lg text-vibranium-200">{i.concept}</h2>
            <Amount cents={i.amountInCents} size={3.75} className="mt-2" />
            <Track state="pending" className="mt-6" />
            <p className="mt-4 text-vibranium-300">
              <span className={`font-semibold ${isLate(i.dueDate) ? 'text-ember-400' : 'text-vibranium-100'}`}>
                {dueIn(i.dueDate)}
              </span>
              , el {formatLongDate(i.dueDate)}
            </p>
            <Breakdown lines={i.lines} className="mt-6 sm:max-w-sm" />
            <PayButton invoice={i} className="mt-6 sm:max-w-sm" />
            <DocumentButton invoice={i} className="mt-4" />
          </li>
        ))}
      </ul>
      {pending.length > 0 && (
        <p className="mt-8 max-w-md text-[15px] text-vibranium-400">
          Pagas en Wompi, la pasarela de pagos de Bancolombia. Esta página no ve ni guarda los datos de tu tarjeta o cuenta.
        </p>
      )}

      <p className="mt-10 break-words text-sm text-vibranium-400">Entraste como {session.email}</p>
      {homeLink}
    </ClientLayout>
  )
}

const PortalPage = () => (
  <SessionProvider>
    <Portal />
  </SessionProvider>
)

export default PortalPage
