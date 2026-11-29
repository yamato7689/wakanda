import { Link } from 'react-router-dom'
import Emblem from '../../../../../shared/components/emblem'

const NotFound = () => (
  <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
    <Emblem className="h-28 w-28 opacity-60" />
    <p className="mt-6 font-display text-6xl font-black tracking-[0.3em] text-metal">404</p>
    <p className="mt-3 text-lg text-vibranium-400">
      Esta ruta no existe dentro de nuestras fronteras.
    </p>
    <Link to="/" className="btn-primary mt-8">
      Volver al inicio
    </Link>
  </div>
)

export default NotFound
