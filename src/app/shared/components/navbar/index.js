import Icon from '../icon'
import ThemeSwitcher from '../theme-switcher'
import { useSession } from '../../session'

const Navbar = ({ onMenu }) => {
  const { email, logout } = useSession()
  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b border-onyx-700 bg-onyx-950/90 px-4 backdrop-blur sm:px-8">
      <button
        className="rounded-md p-2 text-vibranium-400 hover:text-vibranium-100 lg:hidden"
        onClick={onMenu}
        aria-label="Abrir menú"
      >
        <Icon name="menu" />
      </button>

      <div className="relative hidden w-full max-w-xs sm:block">
        <Icon
          name="search"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-vibranium-500"
        />
        <input type="search" placeholder="Buscar" className="input-dark h-9 pl-9" />
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <ThemeSwitcher />
        <button
          className="rounded-md p-2 text-vibranium-400 hover:text-vibranium-100"
          aria-label="Notificaciones"
        >
          <Icon name="bell" className="h-[18px] w-[18px]" />
        </button>
        <span
          className="hidden h-8 w-8 items-center justify-center rounded-full bg-onyx-700 text-xs font-semibold uppercase text-vibranium-100 sm:flex"
          title={email}
        >
          {email[0]}
        </span>
        <button className="btn-ghost px-2" onClick={logout}>
          Salir
        </button>
      </div>
    </header>
  )
}

export default Navbar
