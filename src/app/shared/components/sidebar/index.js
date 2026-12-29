import { NavLink } from 'react-router-dom'
import { menuFor } from '../../routes'
import { useSession } from '../../session'
import Icon from '../icon'
import Emblem from '../emblem'

const Sidebar = ({ open, onClose }) => {
  const { admin } = useSession()
  return (
    <>
      {/* Fondo oscuro en móvil */}
      <div
        className={`fixed inset-0 z-30 bg-black/50 transition-opacity lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
      />
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-onyx-700 bg-onyx-950 transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center gap-2.5 px-5">
          <Emblem />
          <span className="text-[15px] font-semibold tracking-tight text-vibranium-100">Wakanda</span>
          <button
            className="ml-auto rounded-md p-1 text-vibranium-400 hover:text-vibranium-100 lg:hidden"
            onClick={onClose}
            aria-label="Cerrar menú"
          >
            <Icon name="close" />
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
          {menuFor(admin).map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end
              onClick={onClose}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                  isActive
                    ? 'bg-onyx-800 font-medium text-vibranium-100'
                    : 'text-vibranium-400 hover:bg-onyx-900 hover:text-vibranium-200'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    name={item.icon}
                    className={`h-[18px] w-[18px] ${isActive ? 'text-kimoyo-400' : ''}`}
                  />
                  <span>{item.name}</span>
                  {item.soon && <span className="ml-auto text-[11px] text-vibranium-500">Pronto</span>}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  )
}

export default Sidebar
