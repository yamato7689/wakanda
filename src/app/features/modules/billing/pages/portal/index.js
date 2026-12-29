import { Link, Navigate } from 'react-router-dom'
import { isClientSite } from '../../../../../shared/site'
import { SessionProvider, useSession } from '../../../../../shared/session'
import ClientLayout from '../../components/client-layout'
import PayButton from '../../components/pay-button'
import Status from '../../components/status'
import { formatDate, formatMoment, formatMoney } from '../../format'

const Portal = () => {
  const session = useSession()
  if (session.status === 'out') return <Navigate to="/login?next=/mis-pagos" replace />

  const logout = session.status !== 'loading' && (
    <button className="btn-ghost" onClick={session.logout}>
      Salir
    </button>
  )
  if (session.status !== 'in') {
    return (
      <ClientLayout wide actions={logout}>
        <p className="text-center text-vibranium-400">{session.message || 'Cargando…'}</p>
      </ClientLayout>
    )
  }

  const pending = session.invoices.filter((i) => i.status === 'pending')
  const paid = session.invoices.filter((i) => i.status === 'paid')

  return (
    <ClientLayout wide actions={logout}>
      <h1 className="text-2xl font-semibold tracking-tight text-vibranium-100">Mis pagos</h1>
      <p className="mt-1 text-sm text-vibranium-400">{session.email}</p>

      <h2 className="heading mt-10">Pendientes</h2>
      {pending.length === 0 && <p className="mt-3 text-vibranium-400">No tienes pagos pendientes.</p>}
      <ul className="mt-4 space-y-3">
        {pending.map((i) => (
          <li key={i.payToken} className="panel flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
            <div className="flex-1">
              <Status invoice={i} />
              <p className="mt-1 font-medium text-vibranium-100">{i.concept}</p>
              <p className="mt-1 text-sm text-vibranium-400">Fecha límite: {formatDate(i.dueDate)}</p>
            </div>
            <p className="text-lg font-semibold tabular-nums text-vibranium-100">{formatMoney(i.amountInCents)}</p>
            <PayButton payToken={i.payToken} className="sm:w-32" />
          </li>
        ))}
      </ul>

      {paid.length > 0 && (
        <>
          <h2 className="heading mt-12">Historial</h2>
          <ul className="mt-4 divide-y divide-onyx-700 border-y border-onyx-700">
            {paid.map((i) => (
              <li key={i.payToken} className="flex items-center gap-4 py-3.5 text-sm">
                <span className="flex-1 text-vibranium-200">{i.concept}</span>
                <span className="text-vibranium-400">{formatMoment(i.paidAt)}</span>
                <span className="tabular-nums text-vibranium-200">{formatMoney(i.amountInCents)}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      {session.admin && !isClientSite && (
        <Link to="/cobros" className="btn-ghost mt-10">
          Ir al panel de cobros
        </Link>
      )}
    </ClientLayout>
  )
}

const PortalPage = () => (
  <SessionProvider>
    <Portal />
  </SessionProvider>
)

export default PortalPage
