import { Link, useParams } from 'react-router-dom'
import { modules } from '../../../../../shared/modules'
import NotFound from '../notFound'

// Página genérica para los módulos que aún están en construcción
const ModulePlaceholder = () => {
  const { id } = useParams()
  const module = modules.find((m) => m.id === id)
  if (!module) return <NotFound />

  return (
    <>
      <h1 className="title">{module.name}</h1>
      <p className="mt-4 max-w-lg text-lg text-vibranium-300">{module.description}</p>
      <p className="mt-10 text-vibranium-300">Este módulo está en construcción.</p>
      <Link to="/" className="btn-primary mt-6 h-14 px-6 text-base">
        Volver al inicio
      </Link>
    </>
  )
}

export default ModulePlaceholder
