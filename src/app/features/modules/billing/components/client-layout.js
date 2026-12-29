import Emblem from '../../../../shared/components/emblem'
import ThemeSwitcher from '../../../../shared/components/theme-switcher'

// Marco de las páginas de clientes: sin menú ni enlaces a los módulos de la familia
const ClientLayout = ({ children, actions, wide }) => (
  <div className="min-h-full">
    <header className="flex h-16 items-center gap-3 border-b border-onyx-700 px-4 sm:px-8">
      <Emblem />
      <span className="text-[15px] font-semibold tracking-tight text-vibranium-100">Pagos</span>
      <div className="ml-auto flex items-center gap-2">
        <ThemeSwitcher />
        {actions}
      </div>
    </header>
    <main className={`mx-auto px-4 py-12 ${wide ? 'max-w-2xl' : 'max-w-md'}`}>{children}</main>
  </div>
)

export default ClientLayout
