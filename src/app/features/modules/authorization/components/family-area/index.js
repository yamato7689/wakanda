import { useEffect } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import Emblem from '../../../../../shared/components/emblem'
import Mark from '../../../../../shared/components/mark'
import Layout from '../../../../../shared/components/layout'
import { SessionProvider, useSession } from '../../../../../shared/session'
import { isClientSite, showFamilyName, useClientLook } from '../../../../../shared/site'

const Message = ({ children }) => (
  <main className="flex min-h-full flex-col items-center justify-center px-4 py-12 text-center">
    {isClientSite ? <Mark className="h-10 w-10" /> : <Emblem className="h-10 w-10" />}
    {children}
  </main>
)

const Gate = () => {
  const session = useSession()
  const { pathname } = useLocation()
  // En el dominio de clientes no se ve nada de la familia hasta saber quién entró
  useClientLook(isClientSite && !session.family)

  // El dominio de clientes abre con el título «Pagos»
  useEffect(() => {
    if (session.family) showFamilyName()
  }, [session.family])

  if (session.status === 'out') return <Navigate to={`/login?next=${encodeURIComponent(pathname)}`} replace />
  if (session.status === 'loading') {
    return (
      <Message>
        <p className="mt-6 text-vibranium-300">Cargando…</p>
      </Message>
    )
  }
  if (session.status === 'error') {
    return (
      <Message>
        <p role="alert" className="mt-6 text-vibranium-300">{session.message}</p>
        <button className="btn-primary mt-6" onClick={() => window.location.reload()}>
          Reintentar
        </button>
        <button className="btn-ghost mt-2" onClick={session.logout}>
          Salir
        </button>
      </Message>
    )
  }
  // Los clientes van a sus pagos; allí se explica si la cuenta no tiene acceso
  if (!session.family && (session.customer || isClientSite)) return <Navigate to="/mis-pagos" replace />
  if (!session.family) {
    return (
      <Message>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-vibranium-100">
          Esta cuenta no tiene acceso a esta página
        </h1>
        <p className="mt-2 text-vibranium-300">Entraste como {session.email}.</p>
        <Link to="/mis-pagos" className="btn-primary mt-6">
          Ver mis pagos
        </Link>
        <button className="btn-ghost mt-2" onClick={session.logout}>
          Entrar con otra cuenta
        </button>
      </Message>
    )
  }
  return <Layout />
}

// Marco de los módulos de la familia: nada se muestra sin una cuenta autorizada
const FamilyArea = () => (
  <SessionProvider>
    <Gate />
  </SessionProvider>
)

export default FamilyArea
