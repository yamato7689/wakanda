import { Link } from 'react-router-dom'
import { visibleModules, modulePath } from '../../../../../shared/modules'
import { useSession } from '../../../../../shared/session'
import Icon from '../../../../../shared/components/icon'

// Datos de ejemplo para el prototipo
const events = [
  { time: '08:00', title: 'Llevar a los niños al colegio', tag: 'Familia' },
  { time: '17:30', title: 'Práctica de guitarra', tag: 'Música' },
  { time: 'Sáb', title: 'Paseo al parque', tag: 'Recreación' },
]

const greeting = () => {
  const h = new Date().getHours()
  if (h < 12) return 'Buenos días'
  if (h < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

const today = (() => {
  const d = new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })
  return d.charAt(0).toUpperCase() + d.slice(1)
})()

// Los módulos que ya se pueden usar van primero y en grande
const ActiveModule = ({ module }) => (
  <Link
    to={modulePath(module)}
    className="panel-hover group flex items-center gap-5 p-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-kimoyo-400 sm:p-8"
  >
    <Icon name={module.icon} className="h-8 w-8 shrink-0 text-kimoyo-400" />
    <span className="min-w-0 flex-1">
      <span className="block text-xl font-semibold tracking-tight text-vibranium-100">{module.name}</span>
      <span className="mt-1 block text-vibranium-300">{module.description}</span>
    </span>
  </Link>
)

const UpcomingModule = ({ module }) => (
  <Link to={modulePath(module)} className="group flex items-start gap-4 rounded-lg py-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-kimoyo-400">
    <Icon name={module.icon} className="mt-0.5 h-5 w-5 shrink-0 text-vibranium-400" />
    <span>
      <span className="block font-medium text-vibranium-200 transition-colors group-hover:text-vibranium-100">{module.name}</span>
      <span className="mt-0.5 block text-sm leading-relaxed text-vibranium-400">{module.description}</span>
    </span>
  </Link>
)

const Home = () => {
  const { admin } = useSession()
  const modules = visibleModules(admin)
  const active = modules.filter((m) => m.status === 'activo')
  const upcoming = modules.filter((m) => m.status !== 'activo')
  return (
    <div className="mx-auto max-w-5xl space-y-16">
      <section>
        <h1 className="text-4xl font-semibold tracking-tight text-vibranium-100 sm:text-5xl">
          {greeting()}, familia
        </h1>
        <p className="mt-3 text-lg text-vibranium-400">{today}</p>
        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          {active.map((m) => (
            <ActiveModule key={m.id} module={m} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="heading">En construcción</h2>
        <div className="mt-3 grid gap-x-10 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
          {upcoming.map((m) => (
            <UpcomingModule key={m.id} module={m} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="heading">Próximos eventos</h2>
        <ul className="mt-5 divide-y divide-onyx-700 border-y border-onyx-700">
          {events.map((e) => (
            <li key={e.title} className="flex items-center gap-4 py-3.5 text-sm">
              <span className="w-12 tabular-nums text-vibranium-400">{e.time}</span>
              <span className="flex-1 text-vibranium-200">{e.title}</span>
              <span className="text-xs text-vibranium-500">{e.tag}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

export default Home
