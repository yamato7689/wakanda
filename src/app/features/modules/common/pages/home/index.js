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

const ModuleCard = ({ module }) => {
  const active = module.status === 'activo'
  return (
    <Link to={modulePath(module)} className="panel-hover group flex flex-col p-5">
      <div className="flex items-center justify-between">
        <Icon
          name={module.icon}
          className={`h-5 w-5 ${active ? 'text-kimoyo-400' : 'text-vibranium-400'}`}
        />
        {!active && <span className="text-[11px] text-vibranium-500">Próximamente</span>}
      </div>
      <h3 className="mt-6 text-[15px] font-medium text-vibranium-100">{module.name}</h3>
      <p className="mt-1 text-sm leading-relaxed text-vibranium-400">{module.description}</p>
    </Link>
  )
}

const Home = () => {
  const { admin } = useSession()
  return (
    <div className="mx-auto max-w-5xl space-y-14">
      <section>
        <p className="label">{today}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-vibranium-100 sm:text-4xl">
          {greeting()}, familia
        </h1>
        <p className="mt-3 max-w-lg text-vibranium-400">
          Nuestro espacio privado para organizar la vida en familia.
        </p>
      </section>

      <section>
        <h2 className="heading">Módulos</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {visibleModules(admin).map((m) => (
            <ModuleCard key={m.id} module={m} />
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
