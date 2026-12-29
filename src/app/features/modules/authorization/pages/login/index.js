import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  GoogleAuthProvider,
  isSignInWithEmailLink,
  onAuthStateChanged,
  sendSignInLinkToEmail,
  signInWithEmailLink,
  signInWithPopup,
} from 'firebase/auth'
import Emblem from '../../../../../shared/components/emblem'
import ThemeSwitcher from '../../../../../shared/components/theme-switcher'
import { firebase } from '../../../../../shared/firebase'
import { destinations } from '../../../../../shared/routes'

const EMAIL_KEY = 'wakanda-login-email'

const errors = {
  'auth/invalid-action-code': 'Este enlace ya se usó o venció. Pide uno nuevo.',
  'auth/expired-action-code': 'Este enlace ya se usó o venció. Pide uno nuevo.',
  'auth/invalid-email': 'El correo no coincide con el del enlace.',
  'auth/popup-blocked': 'Tu navegador bloqueó la ventana de Google. Permítela e inténtalo de nuevo.',
}
const cancelled = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request']

const storedEmail = () => {
  try {
    return window.localStorage.getItem(EMAIL_KEY) || ''
  } catch {
    return ''
  }
}
const storeEmail = (email) => {
  try {
    if (email) window.localStorage.setItem(EMAIL_KEY, email)
    else window.localStorage.removeItem(EMAIL_KEY)
  } catch {
    // Sin almacenamiento: se vuelve a pedir el correo al abrir el enlace
  }
}

// Acceso sin contraseña: con Google o con un enlace que llega al correo
const Login = () => {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const next = destinations.includes(params.get('next')) ? params.get('next') : '/mis-pagos'
  const [email, setEmail] = useState(storedEmail)
  const [fromLink, setFromLink] = useState(false)
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let stop = () => {}
    let active = true
    firebase()
      .then(({ auth }) => {
        if (!active) return
        setFromLink(isSignInWithEmailLink(auth, window.location.href))
        stop = onAuthStateChanged(auth, (user) => user && navigate(next, { replace: true }))
      })
      .catch(() => active && setError('El inicio de sesión no está disponible en este momento.'))
    return () => {
      active = false
      stop()
    }
  }, [navigate, next])

  const attempt = async (action) => {
    setBusy(true)
    setError('')
    try {
      await action((await firebase()).auth)
    } catch (e) {
      if (!cancelled.includes(e.code)) setError(errors[e.code] || 'No pudimos iniciar tu sesión. Inténtalo de nuevo.')
    }
    setBusy(false)
  }

  const submit = (e) => {
    e.preventDefault()
    attempt(async (auth) => {
      if (fromLink) {
        await signInWithEmailLink(auth, email, window.location.href)
        storeEmail('')
        return
      }
      await sendSignInLinkToEmail(auth, email, {
        url: `${window.location.origin}/login?next=${next}`,
        handleCodeInApp: true,
      })
      storeEmail(email)
      setSent(true)
    })
  }

  return (
    <div className="relative flex min-h-full items-center justify-center px-4 py-12">
      <ThemeSwitcher className="absolute right-4 top-4" />
      <div className="w-full max-w-sm">
        <Emblem className="mx-auto h-9 w-9" />
        <h1 className="mt-6 text-center text-2xl font-semibold tracking-tight text-vibranium-100">
          Iniciar sesión
        </h1>
        {sent ? (
          <p role="status" className="mt-6 text-center text-vibranium-300">
            Te enviamos un enlace a {email}. Ábrelo en este dispositivo para entrar.
          </p>
        ) : (
          <>
            <p className="mt-1 text-center text-sm text-vibranium-400">
              {fromLink
                ? 'Confirma tu correo para entrar'
                : next === '/mis-pagos'
                ? 'Usa el correo donde recibes tus cobros'
                : 'Usa el correo que tiene acceso'}
            </p>
            <form className="mt-8 space-y-4" onSubmit={submit}>
              <label className="block">
                <span className="label">Correo</span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  className="input-dark mt-1.5"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              <button type="submit" disabled={busy} className="btn-primary w-full disabled:opacity-50">
                {fromLink ? 'Entrar' : 'Enviarme un enlace de acceso'}
              </button>
            </form>
            {!fromLink && (
              <button
                className="btn-ghost mt-3 w-full border border-onyx-700"
                disabled={busy}
                onClick={() => attempt((auth) => signInWithPopup(auth, new GoogleAuthProvider()))}
              >
                Entrar con Google
              </button>
            )}
          </>
        )}
        {error && (
          <p role="alert" className="mt-4 text-center text-sm text-ember-400">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}

export default Login
