import { NavLink } from 'react-router-dom'
import { routes } from '../../routes'
import Icon from '../icon'
import Emblem from '../emblem'

const Sidebar = ({ open, onClose }) => (
  <>
    {/* Fondo oscuro en móvil */}
    <div
      className={`fixed inset-0 z-30 bg-black/60 backdrop-blur-sm transition-opacity lg:hidden ${
        open ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      onClick={onClose}
    />
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-vibranium-500/20 bg-onyx-900/95 backdrop-blur-xl transition-transform duration-300 lg:static lg:translate-x-0 ${
        open ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex items-center gap-3 px-6 pb-6 pt-7">
        <Emblem className="h-11 w-11 drop-shadow-[0_0_10px_rgba(var(--glow),0.6)]" />
        <div>
          <p className="font-display text-lg font-bold tracking-[0.3em] text-metal">
            WAKANDA
          </p>
          <p className="text-[11px] uppercase tracking-[0.18em] text-vibranium-500">
            Plataforma familiar
          </p>
        </div>
        <button
          className="ml-auto rounded-lg p-1 text-vibranium-400 hover:text-white lg:hidden"
          onClick={onClose}
          aria-label="Cerrar menú"
        >
          <Icon name="close" />
        </button>
      </div>
      <div className="tribal-strip mx-6" />

      <nav className="mt-6 flex-1 space-y-1 overflow-y-auto px-3">
        <p className="px-3 pb-2 text-[11px] uppercase tracking-[0.25em] text-vibranium-500">
          Módulos
        </p>
        {routes.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end
            onClick={onClose}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold tracking-wide transition ${
                isActive
                  ? 'bg-kimoyo-600/20 text-white shadow-[inset_0_0_0_1px_rgba(var(--glow),0.45)]'
                  : 'text-vibranium-300 hover:bg-onyx-700/60 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute -left-3 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r bg-kimoyo-400 shadow-glow" />
                )}
                <Icon
                  name={item.icon}
                  className={`h-5 w-5 ${
                    isActive ? 'text-kimoyo-300' : 'text-vibranium-400 group-hover:text-kimoyo-300'
                  }`}
                />
                <span>{item.name}</span>
                {item.soon && (
                  <span className="ml-auto rounded-md border border-vibranium-500/25 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-vibranium-500">
                    Pronto
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="m-4 rounded-xl border border-kimoyo-500/25 bg-kimoyo-700/10 p-4">
        <div className="flex items-center gap-2 text-kimoyo-300">
          <Icon name="lock" className="h-4 w-4" />
          <span className="font-display text-[11px] uppercase tracking-widest">
            Red privada
          </span>
        </div>
        <p className="mt-1 text-sm text-vibranium-400">
          Solo los miembros de la familia tienen acceso.
        </p>
      </div>
    </aside>
  </>
)

export default Sidebar
