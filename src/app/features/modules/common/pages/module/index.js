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
    <div className="mx-auto max-w-xl py-12 text-center">
      <Icon name={module.icon} className="mx-auto h-8 w-8 text-kimoyo-400" />
      <h1 className="mt-6 text-2xl font-semibold tracking-tight text-vibranium-100">
        {module.name}
      </h1>
      <p className="mt-2 text-vibranium-400">{module.description}</p>
      <p className="mt-8 text-sm text-vibranium-500">Este módulo está en construcción.</p>
      <Link to="/" className="btn-ghost mt-6">
        Volver al inicio
      </Link>
    </div>
  )
}

export default ModulePlaceholder
