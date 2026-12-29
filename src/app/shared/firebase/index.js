import { initializeApp } from 'firebase/app'
import { getAuth, connectAuthEmulator } from 'firebase/auth'
import { getFunctions, httpsCallable, connectFunctionsEmulator } from 'firebase/functions'

const useEmulators = process.env.REACT_APP_FIREBASE_EMULATORS === 'true'

// Firebase Hosting publica la configuración del proyecto en esta ruta, así
// que no hace falta copiar llaves al código.
const loadConfig = async () => {
  if (useEmulators) return { projectId: 'demo-wakanda', apiKey: 'demo' }
  const res = await fetch('/__/firebase/init.json')
  if (!res.ok) throw new Error('Firebase no está configurado')
  return res.json()
}

let services
export const firebase = () => {
  if (!services) {
    services = loadConfig().then((config) => {
      const app = initializeApp(config)
      const auth = getAuth(app)
      auth.languageCode = 'es'
      const functions = getFunctions(app, 'us-central1')
      if (useEmulators) {
        connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
        connectFunctionsEmulator(functions, '127.0.0.1', 5001)
      }
      return { auth, functions }
    })
    services.catch(() => {
      services = undefined
    })
  }
  return services
}

const FALLBACK = 'No pudimos conectarnos. Revisa tu internet e inténtalo de nuevo.'

// Los errores propios de las funciones ya vienen redactados para la persona
const ownCodes = ['invalid-argument', 'not-found', 'failed-precondition', 'permission-denied', 'unauthenticated', 'internal']

export const call = async (name, data) => {
  try {
    const { functions } = await firebase()
    return (await httpsCallable(functions, name)(data)).data
  } catch (e) {
    const code = String(e.code || '').replace('functions/', '')
    // Firebase agrega el código HTTP al final del mensaje: «… no es válido. [404]»
    const message = String(e.message || '').replace(/ \[\d+\]$/, '')
    const readable = ownCodes.includes(code) && message && message.toLowerCase() !== code.replace('-', ' ')
    const error = new Error(readable && /\s/.test(message) ? message : FALLBACK)
    error.code = code
    throw error
  }
}
