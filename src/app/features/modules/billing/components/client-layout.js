import Mark from '../../../../shared/components/mark'
import { PAYEE, useClientLook } from '../../../../shared/site'

// Marco de las páginas de clientes: sin menú, temas ni enlaces a los módulos de
// la familia. `aside` va a la derecha en computador y debajo en celular.
const ClientLayout = ({ children, actions, aside }) => {
  useClientLook(true)
  return (
    <div className="mx-auto min-h-full max-w-5xl px-5 sm:px-10">
      <header className="flex h-20 items-center gap-3">
        <Mark />
        <span className="font-semibold text-vibranium-100">Pagos a {PAYEE}</span>
        <div className="-mr-4 ml-auto">{actions}</div>
      </header>
      <div className="grid gap-x-20 gap-y-14 pb-20 pt-10 sm:pt-20 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <main className="min-w-0">{children}</main>
        {aside && <aside>{aside}</aside>}
      </div>
    </div>
  )
}

export default ClientLayout
