import { Link } from 'react-router-dom'
import { visibleModules, modulePath } from '../../../../../shared/modules'
import { useSession } from '../../../../../shared/session'

const greeting = () => {
  const h = new Date().getHours()
  if (h < 12) return 'Buenos días'
  if (h < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

const today = () => new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })

// La barra y el punto de las páginas de cobros, en el color del tema. Se completa
// al pasar el cursor o llegar con el teclado.
const Bar = () => (
  <span aria-hidden="true" className="mt-6 flex items-center gap-2">
    <span className="h-1.5 flex-1 rounded-sm bg-onyx-800">
      <span className="block h-full w-14 rounded-sm bg-kimoyo-500 transition-all duration-500 ease-out group-hover:w-full group-focus-visible:w-full motion-reduce:transition-none" />
    </span>
    <span className="h-3 w-3 rounded-full bg-onyx-700 transition-colors duration-500 group-hover:bg-kimoyo-500 group-focus-visible:bg-kimoyo-500" />
  </span>
)

const Home = () => {
  const { admin } = useSession()
  const modules = visibleModules(admin)
  const active = modules.filter((m) => m.status === 'activo')
  const upcoming = modules.filter((m) => m.status !== 'activo')
  return (
    <div className="grid gap-x-20 gap-y-14 lg:grid-cols-[minmax(0,1fr)_19rem]">
      <div>
        <h1 className="title">{greeting()}, familia</h1>
        <p className="mt-3 text-lg text-vibranium-300">Hoy es {today()}.</p>

        <ul className="mt-12 space-y-12">
          {active.map((m) => (
            <li key={m.id}>
              <Link to={modulePath(m)} className="group block rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-kimoyo-400 focus-visible:ring-offset-8 focus-visible:ring-offset-onyx-950">
                <span className="block text-[3.25rem] font-medium leading-none tracking-[-0.035em] text-vibranium-100 sm:text-[4.5rem]">
                  {m.name}
                </span>
                <Bar />
                <span className="mt-4 block text-lg text-vibranium-300">{m.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <aside>
        <h2 className="font-semibold text-vibranium-100">En construcción</h2>
        <ul className="mt-2 divide-y divide-onyx-700">
          {upcoming.map((m) => (
            <li key={m.id}>
              <Link
                to={modulePath(m)}
                className="block rounded py-3.5 text-[15px] text-vibranium-200 transition-colors hover:text-kimoyo-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-kimoyo-400"
              >
                {m.name}
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}

export default Home
