import { Link } from 'react-router-dom'
import { modules, modulePath } from '../../../../../shared/modules'
import Icon from '../../../../../shared/components/icon'
import Emblem from '../../../../../shared/components/emblem'

// Datos de ejemplo para el prototipo
const stats = [
  { label: 'Miembros', value: '4', icon: 'family' },
  { label: 'Eventos hoy', value: '2', icon: 'calendar' },
  { label: 'Tareas abiertas', value: '7', icon: 'work' },
  { label: 'Módulos activos', value: modules.filter((m) => m.status === 'activo').length, icon: 'spark' },
]

const events = [
  { time: '08:00', title: 'Llevar a los niños al colegio', tag: 'Familia' },
  { time: '17:30', title: 'Práctica de guitarra', tag: 'Música' },
  { time: 'Sáb', title: 'Paseo al parque', tag: 'Recreación' },
]

const members = [
  { name: 'Papá', initials: 'PA', color: 'from-kimoyo-500 to-kimoyo-700' },
  { name: 'Mamá', initials: 'MA', color: 'from-ember-400 to-ember-500' },
  { name: 'Hija', initials: 'HI', color: 'from-vibranium-300 to-vibranium-500' },
  { name: 'Hijo', initials: 'HO', color: 'from-kimoyo-400 to-onyx-600' },
]

const greeting = () => {
  const h = new Date().getHours()
  if (h < 12) return 'Buenos días'
  if (h < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

const ModuleCard = ({ module }) => {
  const active = module.status === 'activo'
  return (
    <Link
      to={modulePath(module)}
      className="panel-glow group flex flex-col overflow-hidden p-5"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-kimoyo-400/70 to-transparent opacity-0 transition group-hover:opacity-100" />
      <div className="flex items-start justify-between">
        <div className="flex h-12 w-12 rotate-45 items-center justify-center rounded-lg border border-vibranium-400/30 bg-onyx-800 transition group-hover:border-kimoyo-400/70 group-hover:shadow-glow">
          <Icon name={module.icon} className="h-6 w-6 -rotate-45 text-vibranium-200 group-hover:text-kimoyo-300" />
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest ${
            active
              ? 'bg-kimoyo-500/20 text-kimoyo-300 ring-1 ring-kimoyo-400/40'
              : 'bg-onyx-700/70 text-vibranium-400 ring-1 ring-vibranium-500/25'
          }`}
        >
          {active ? 'Activo' : 'Próximamente'}
        </span>
      </div>
      <h3 className="mt-5 font-display text-sm font-bold uppercase tracking-[0.2em] text-vibranium-100">
        {module.name}
      </h3>
      <p className="mt-2 flex-1 text-[15px] leading-snug text-vibranium-400">
        {module.description}
      </p>
      <div className="mt-4 flex items-center gap-1 text-xs font-semibold uppercase tracking-widest text-vibranium-500 transition group-hover:text-kimoyo-300">
        {active ? 'Entrar' : 'Ver detalles'}
        <Icon name="arrow" className="h-4 w-4 transition group-hover:translate-x-1" />
      </div>
    </Link>
  )
}

const Home = () => (
  <div className="mx-auto max-w-7xl space-y-8">
    {/* Portada */}
    <section className="panel overflow-hidden p-6 sm:p-10">
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-kimoyo-600/25 blur-3xl animate-pulse-glow" />
      <div className="relative flex flex-col-reverse items-start gap-8 md:flex-row md:items-center">
        <div className="flex-1">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-kimoyo-300">
            {greeting()}, familia
          </p>
          <h1 className="mt-3 font-display text-3xl font-black uppercase leading-tight tracking-[0.12em] text-metal sm:text-5xl">
            Bienvenidos
            <br />a Wakanda
          </h1>
          <p className="mt-4 max-w-xl text-lg text-vibranium-300">
            Nuestro espacio privado para organizar la vida en familia: trabajo,
            estudio, recreación y todo lo que construyamos juntos.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/music/memorization" className="btn-primary">
              <Icon name="music" className="h-4 w-4" /> Practicar música
            </Link>
            <a href="#modulos" className="btn-ghost">
              Explorar módulos
            </a>
          </div>
        </div>
        <Emblem
          animated
          className="h-36 w-36 shrink-0 drop-shadow-[0_0_30px_rgba(var(--glow),0.55)] sm:h-56 sm:w-56"
        />
      </div>
      <div className="tribal-strip absolute inset-x-0 bottom-0" />
    </section>

    {/* Indicadores */}
    <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="panel flex items-center gap-4 p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-kimoyo-600/20 text-kimoyo-300 ring-1 ring-kimoyo-500/30">
            <Icon name={s.icon} />
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-white">{s.value}</p>
            <p className="text-xs uppercase tracking-widest text-vibranium-500">{s.label}</p>
          </div>
        </div>
      ))}
    </section>

    {/* Módulos */}
    <section id="modulos" className="scroll-mt-24">
      <div className="mb-5 flex items-end justify-between">
        <div>
          <h2 className="heading text-lg">Módulos</h2>
          <p className="text-vibranium-500">Las áreas de nuestra plataforma</p>
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {modules.map((m) => (
          <ModuleCard key={m.id} module={m} />
        ))}
      </div>
    </section>

    {/* Widgets */}
    <section className="grid gap-5 lg:grid-cols-3">
      <div className="panel p-6 lg:col-span-2">
        <h2 className="heading text-sm">Próximos eventos</h2>
        <ul className="mt-4 divide-y divide-vibranium-500/10">
          {events.map((e) => (
            <li key={e.title} className="flex items-center gap-4 py-3">
              <span className="w-14 font-display text-sm text-kimoyo-300">{e.time}</span>
              <span className="flex-1 text-[15px] text-vibranium-200">{e.title}</span>
              <span className="rounded-md border border-vibranium-500/25 px-2 py-0.5 text-xs text-vibranium-400">
                {e.tag}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="panel p-6">
        <h2 className="heading text-sm">La familia</h2>
        <ul className="mt-4 space-y-3">
          {members.map((m) => (
            <li key={m.name} className="flex items-center gap-3">
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br ${m.color} font-display text-xs font-bold text-onyx-950 ring-2 ring-onyx-900`}
              >
                {m.initials}
              </span>
              <span className="flex-1 font-semibold text-vibranium-200">{m.name}</span>
              <span className="h-2 w-2 rounded-full bg-kimoyo-400 shadow-glow" title="En línea" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  </div>
)

export default Home
