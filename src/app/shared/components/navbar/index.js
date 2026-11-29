import { Link } from 'react-router-dom'
import Icon from '../icon'
import ThemeSwitcher from '../theme-switcher'

const fecha = new Date().toLocaleDateString('es', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})
const today = fecha.charAt(0).toUpperCase() + fecha.slice(1)

const Navbar = ({ onMenu }) => (
  <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-vibranium-500/20 bg-onyx-950/70 px-4 backdrop-blur-xl sm:px-8">
    <button
      className="rounded-lg p-2 text-vibranium-300 hover:bg-onyx-700 hover:text-white lg:hidden"
      onClick={onMenu}
      aria-label="Abrir menú"
    >
      <Icon name="menu" />
    </button>

    <div className="relative hidden max-w-md flex-1 sm:block">
      <Icon
        name="search"
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-vibranium-500"
      />
      <input
        type="search"
        placeholder="Buscar en la plataforma…"
        className="input-dark h-10 pl-9 text-sm"
      />
    </div>

    <div className="ml-auto flex items-center gap-3 sm:gap-4">
      <ThemeSwitcher />
      <span className="hidden text-sm text-vibranium-400 xl:inline">
        {today}
      </span>
      <button
        className="relative rounded-lg p-2 text-vibranium-300 hover:bg-onyx-700 hover:text-white"
        aria-label="Notificaciones"
      >
        <Icon name="bell" />
        <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-kimoyo-400 shadow-glow" />
      </button>
      <Link
        to="/login"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-kimoyo-400/60 bg-gradient-to-br from-kimoyo-600 to-onyx-700 font-display text-xs font-bold text-white shadow-glow"
        title="Mi cuenta"
      >
        TÚ
      </Link>
    </div>
  </header>
)

export default Navbar
