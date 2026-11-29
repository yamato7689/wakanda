import { Link } from 'react-router-dom'

const NotFound = () => (
  <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
    <p className="text-5xl font-semibold tracking-tight text-vibranium-100">404</p>
    <p className="mt-3 text-vibranium-400">Esta página no existe.</p>
    <Link to="/" className="btn-primary mt-8">
      Volver al inicio
    </Link>
  </div>
)

export default NotFound
