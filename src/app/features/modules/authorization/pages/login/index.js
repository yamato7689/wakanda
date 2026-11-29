import { Link } from 'react-router-dom'
import Emblem from '../../../../../shared/components/emblem'
import ThemeSwitcher from '../../../../../shared/components/theme-switcher'

// Prototipo visual del acceso; la autenticación real se conectará después
const Login = () => (
  <div className="relative flex min-h-full items-center justify-center px-4 py-12">
    <ThemeSwitcher className="absolute right-4 top-4" />
    <div className="w-full max-w-sm">
      <Emblem className="mx-auto h-9 w-9" />
      <h1 className="mt-6 text-center text-2xl font-semibold tracking-tight text-vibranium-100">
        Entrar a Wakanda
      </h1>
      <p className="mt-1 text-center text-sm text-vibranium-400">Acceso solo para la familia</p>
      <form className="mt-8 space-y-4" onSubmit={(e) => e.preventDefault()}>
        <label className="block">
          <span className="label">Correo</span>
          <input type="email" className="input-dark mt-1.5" placeholder="tu@familia.com" />
        </label>
        <label className="block">
          <span className="label">Contraseña</span>
          <input type="password" className="input-dark mt-1.5" />
        </label>
        <button type="submit" className="btn-primary w-full">
          Entrar
        </button>
      </form>
      <Link to="/" className="mt-6 block text-center text-sm text-vibranium-500 hover:text-vibranium-200">
        Volver al inicio
      </Link>
    </div>
  </div>
)

export default Login
