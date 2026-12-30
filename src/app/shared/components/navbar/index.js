import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { readyMenuFor } from '../../routes'
import { useSession } from '../../session'
import Emblem from '../emblem'
import ThemeSwitcher from '../theme-switcher'

const focus = 'rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-kimoyo-400'

const Navbar = () => {
  const { admin, email, logout } = useSession()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const items = readyMenuFor(admin)

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return undefined
    const close = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [open])

  return (
    <header className="relative z-20 flex h-20 items-center gap-10">
      <Link to="/" className={`flex items-center gap-3 font-semibold text-vibranium-100 ${focus}`}>
        <Emblem />
        Wakanda
      </Link>

      <nav aria-label="Principal" className="hidden gap-7 md:flex">
        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end
            className={({ isActive }) =>
              `border-b-2 py-1 transition-colors ${focus} ${
                isActive ? 'border-kimoyo-400 text-vibranium-100' : 'border-transparent text-vibranium-300 hover:text-vibranium-100'
              }`
            }
          >
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-2">
        <ThemeSwitcher />
        <button className="btn-ghost -mr-4 hidden md:inline-flex" onClick={logout} title={email}>
          Salir
        </button>
        <button className="btn-ghost -mr-4 text-base text-vibranium-100 md:hidden" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(true)}>
          Menú
        </button>
      </div>

      {/* En celular el menú ocupa toda la pantalla */}
      {open && (
        <div id="menu" className="fixed inset-0 z-30 flex flex-col overflow-y-auto bg-onyx-950 px-5 sm:px-10 md:hidden">
          <div className="flex h-20 shrink-0 items-center justify-between">
            <Emblem />
            <button autoFocus className="btn-ghost -mr-4 text-base text-vibranium-100" onClick={() => setOpen(false)}>
              Cerrar
            </button>
          </div>
          <nav aria-label="Principal" className="mt-8 flex flex-col items-start gap-5">
            {items.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `text-4xl font-semibold tracking-tight ${focus} ${isActive ? 'text-kimoyo-300' : 'text-vibranium-100'}`
                }
              >
                {item.name}
              </NavLink>
            ))}
          </nav>
          <div className="mt-auto py-8">
            <p className="break-words text-sm text-vibranium-400">{email}</p>
            <button className="text-link mt-2" onClick={logout}>
              Salir
            </button>
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
