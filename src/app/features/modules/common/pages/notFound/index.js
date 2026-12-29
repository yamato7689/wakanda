import { Link } from 'react-router-dom'

const NotFound = () => (
  <div className="mx-auto max-w-6xl px-5 py-20 sm:px-10">
    <h1 className="title">Esta página no existe</h1>
    <Link to="/" className="btn-primary mt-8">
      Volver al inicio
    </Link>
  </div>
)

export default NotFound
