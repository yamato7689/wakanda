import { Link } from 'react-router-dom'
import Emblem from '../../../../../shared/components/emblem'
import ThemeSwitcher from '../../../../../shared/components/theme-switcher'

// Prototipo visual del acceso; la autenticación real se conectará después
const Login = () => (
  <div className="relative flex min-h-full items-center justify-center overflow-hidden px-4 py-12">
    <ThemeSwitcher className="absolute right-4 top-4" />
    <div className="pointer-events-none absolute left-1/2 top-1/3 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-kimoyo-600/25 blur-3xl animate-pulse-glow" />
    <div className="panel relative w-full max-w-md overflow-hidden p-8 sm:p-10">
      <div className="flex flex-col items-center text-center">
        <Emblem animated className="h-24 w-24 drop-shadow-[0_0_24px_rgba(var(--glow),0.6)]" />
        <h1 className="mt-5 font-display text-2xl font-black tracking-[0.35em] text-metal">
          WAKANDA
        </h1>
        <p className="mt-1 text-sm uppercase tracking-[0.25em] text-vibranium-500">
          Acceso familiar
        </p>
      </div>
      <form className="mt-8 space-y-4" onSubmit={(e) => e.preventDefault()}>
        <label className="block">
          <span className="text-xs uppercase tracking-widest text-vibranium-400">Correo</span>
          <input type="email" className="input-dark mt-1" placeholder="tu@familia.com" />
        </label>
        <label className="block">
          <span className="text-xs uppercase tracking-widest text-vibranium-400">Contraseña</span>
          <input type="password" className="input-dark mt-1" placeholder="••••••••" />
        </label>
        <button type="submit" className="btn-primary w-full py-3">
          Entrar
        </button>
      </form>
      <Link
        to="/"
        className="mt-6 block text-center text-sm text-vibranium-500 hover:text-kimoyo-300"
      >
        Volver al inicio
      </Link>
      <div className="tribal-strip absolute inset-x-0 bottom-0" />
    </div>
  </div>
)

export default Login
