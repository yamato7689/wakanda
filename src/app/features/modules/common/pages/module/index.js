import { Link, useParams } from 'react-router-dom'
import { modules } from '../../../../../shared/modules'
import Icon from '../../../../../shared/components/icon'
import NotFound from '../notFound'

// Página genérica para los módulos que aún están en construcción
const ModulePlaceholder = () => {
  const { id } = useParams()
  const module = modules.find((m) => m.id === id)
  if (!module) return <NotFound />

  return (
    <div className="mx-auto max-w-3xl">
      <div className="panel overflow-hidden p-8 text-center sm:p-12">
        <div className="pointer-events-none absolute left-1/2 top-0 h-48 w-48 -translate-x-1/2 rounded-full bg-kimoyo-600/25 blur-3xl" />
        <div className="relative mx-auto flex h-20 w-20 rotate-45 items-center justify-center rounded-2xl border border-kimoyo-400/50 bg-onyx-800 shadow-glow-lg">
          <Icon name={module.icon} className="h-9 w-9 -rotate-45 text-kimoyo-300" />
        </div>
        <h1 className="relative mt-8 font-display text-2xl font-black uppercase tracking-[0.25em] text-metal sm:text-3xl">
          {module.name}
        </h1>
        <p className="relative mt-3 text-lg text-vibranium-300">{module.description}</p>
        <div className="relative mx-auto mt-8 max-w-sm">
          <div className="flex justify-between text-xs uppercase tracking-widest text-vibranium-500">
            <span>En construcción</span>
            <span>Fase 1</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-onyx-700">
            <div className="h-full w-1/4 rounded-full bg-gradient-to-r from-kimoyo-700 to-kimoyo-400 shadow-glow" />
          </div>
        </div>
        <Link to="/" className="btn-ghost relative mt-10">
          Volver al inicio
        </Link>
      </div>
    </div>
  )
}

export default ModulePlaceholder
