import { Link } from 'react-router-dom'
import { visibleModules, modulePath } from '../../../../../shared/modules'
import { useSession } from '../../../../../shared/session'
import { BigEmblem } from '../../../../../shared/components/emblem'

const greeting = () => {
  const h = new Date().getHours()
  if (h < 12) return 'Buenos días'
  if (h < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

const today = () =>
  new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })

const Home = () => {
  const { admin } = useSession()
  const modules = visibleModules(admin)
  const active = modules.filter((m) => m.status === 'activo')
  const upcoming = modules.filter((m) => m.status !== 'activo')
  return (
    <>
      <BigEmblem />
      <div className="relative">
        <h1 className="text-[clamp(3.25rem,11vw,8.5rem)] font-semibold leading-[0.9] tracking-[-0.045em] text-vibranium-100">
          {greeting()},
          <br />
          familia
        </h1>
        <p className="mt-6 text-xl text-vibranium-200">Hoy es {today()}.</p>

        {/* Lo que ya se puede usar, como un índice en letra grande */}
        <ul className="mt-20 border-t border-onyx-600 sm:mt-28">
          {active.map((m) => (
            <li key={m.id} className="border-b border-onyx-600">
              <Link
                to={modulePath(m)}
                className="group flex flex-col gap-x-10 gap-y-2 py-7 focus:outline-none focus-visible:ring-2 focus-visible:ring-kimoyo-400 sm:flex-row sm:items-baseline sm:py-8"
              >
                <span className="text-4xl font-semibold tracking-[-0.035em] text-vibranium-100 transition-colors group-hover:text-kimoyo-400 sm:w-1/2 sm:text-6xl">
                  {m.name}
                </span>
                <span className="text-lg text-vibranium-200 sm:flex-1">{m.description}</span>
              </Link>
            </li>
          ))}
        </ul>

        <section className="mt-14 gap-x-10 sm:flex">
          <h2 className="text-lg text-vibranium-300 sm:w-1/2">En construcción</h2>
          <ul className="mt-4 flex flex-wrap gap-x-7 gap-y-3 text-lg sm:mt-0 sm:flex-1">
            {upcoming.map((m) => (
              <li key={m.id}>
                <Link to={modulePath(m)} className="text-link">
                  {m.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}

export default Home
