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
import { isClientSite, useClientLook } from '../../../../../shared/site'
import ClientLayout from '../../../billing/components/client-layout'
import GoogleIcon from '../../components/google-icon'

const EMAIL_KEY = 'wakanda-login-email'

const errors = {
  'auth/invalid-action-code': 'Este enlace ya se usó o venció. Pide uno nuevo.',
  'auth/expired-action-code': 'Este enlace ya se usó o venció. Pide uno nuevo.',
  'auth/invalid-email': 'El correo no coincide con el del enlace.',
  'auth/operation-not-allowed': 'Este modo de entrar no está activado. Avísale a quien administra la página.',
  'auth/configuration-not-found': 'Este modo de entrar no está activado. Avísale a quien administra la página.',
  'auth/unauthorized-domain': 'Esta dirección no está autorizada para iniciar sesión. Avísale a quien administra la página.',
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

const googleProvider = () => {
  const provider = new GoogleAuthProvider()
  // Deja elegir la cuenta aunque ya haya una abierta en el navegador
  provider.setCustomParameters({ prompt: 'select_account' })
  return provider
}

// Acceso sin contraseña: los clientes entran solo con Google; la familia,
// también con un enlace que llega al correo
const Login = () => {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const next = destinations.includes(params.get('next')) ? params.get('next') : '/'
  const google = isClientSite || next === '/mis-pagos'
  useClientLook(google)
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
        setFromLink(!google && isSignInWithEmailLink(auth, window.location.href))
        stop = onAuthStateChanged(auth, (user) => user && navigate(next, { replace: true, state: { fromLogin: true } }))
      })
      .catch(() => active && setError('El inicio de sesión no está disponible en este momento.'))
    return () => {
      active = false
      stop()
    }
  }, [navigate, next, google])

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

  const withGoogle = () => attempt((auth) => signInWithPopup(auth, googleProvider()))

  if (google) {
    return (
      <ClientLayout>
        <div className="max-w-lg">
          <h1 className="text-4xl font-semibold tracking-tight text-vibranium-100 sm:text-5xl">Entra a ver tus pagos</h1>
          <p className="mt-4 text-lg text-vibranium-300">
            Usa la cuenta de Google que tiene acceso. No necesitas crear otra contraseña.
          </p>
          <button className="btn-primary mt-10 h-14 w-full gap-3 sm:max-w-sm px-6 text-base disabled:opacity-60" disabled={busy} onClick={withGoogle}>
            <GoogleIcon />
            Entrar con Google
          </button>
          {error && (
            <p role="alert" className="mt-4 text-ember-400">
              {error}
            </p>
          )}
          <div className="mt-8 space-y-2 text-[15px] text-vibranium-400">
            <p>Usamos tu correo para mostrarte solo tus pagos. Nunca vemos tu contraseña.</p>
            <p>Si te llegó un link de pago, ábrelo y paga sin entrar.</p>
          </div>
        </div>
      </ClientLayout>
    )
  }

  return (
    <div className="mx-auto min-h-full max-w-5xl px-5 sm:px-10">
      <header className="flex h-20 items-center gap-3">
        <Emblem />
        <span className="font-semibold text-vibranium-100">Wakanda</span>
        <div className="-mr-3 ml-auto">
          <ThemeSwitcher />
        </div>
      </header>
      <main className="max-w-lg pb-20 pt-10 sm:pt-20">
        <h1 className="title">Entra a Wakanda</h1>
        <p role={sent ? 'status' : undefined} className="mt-4 text-lg text-vibranium-300">
          {sent
            ? `Te enviamos un enlace a ${email}. Ábrelo en este dispositivo para entrar.`
            : fromLink
            ? 'Confirma tu correo para entrar.'
            : 'El espacio privado de la familia. Usa la cuenta que tiene acceso.'}
        </p>
        <div className="sm:max-w-sm">
          {!sent && !fromLink && (
            <button className="btn-primary mt-10 h-14 w-full gap-3 px-6 text-base disabled:opacity-60" disabled={busy} onClick={withGoogle}>
              <GoogleIcon />
              Entrar con Google
            </button>
          )}
          {!sent && (
            <form className="mt-10" onSubmit={submit}>
              <label className="block">
                <span className="label">{fromLink ? 'Tu correo' : 'O recibe un enlace en tu correo'}</span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  className="input mt-2 h-14 px-4"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              <button
                type="submit"
                disabled={busy}
                className={`mt-3 h-14 w-full text-base disabled:opacity-60 ${fromLink ? 'btn-primary' : 'btn-ghost border border-onyx-600 text-vibranium-100'}`}
              >
                {fromLink ? 'Entrar' : 'Enviarme el enlace'}
              </button>
            </form>
          )}
          {error && (
            <p role="alert" className="mt-4 text-ember-400">
              {error}
            </p>
          )}
        </div>
      </main>
    </div>
  )
}

export default Login
