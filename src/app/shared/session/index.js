import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { call, firebase } from '../firebase'

const SessionContext = createContext(null)

// status: 'loading' | 'out' | 'in' | 'error'
export const SessionProvider = ({ children }) => {
  const [session, setSession] = useState({ status: 'loading' })

  const load = useCallback(async () => {
    try {
      const data = await call('mySession')
      // Quien administra siempre es de la familia
      setSession({ status: 'in', ...data, family: Boolean(data.admin || data.family) })
    } catch (e) {
      setSession({ status: 'error', message: e.message })
    }
  }, [])

  useEffect(() => {
    let stop = () => {}
    let active = true
    firebase()
      .then(({ auth }) => {
        if (!active) return
        stop = onAuthStateChanged(auth, (user) => (user ? load() : setSession({ status: 'out' })))
      })
      .catch(() => active && setSession({ status: 'error', message: 'El inicio de sesión no está disponible en este momento.' }))
    return () => {
      active = false
      stop()
    }
  }, [load])

  const logout = async () => signOut((await firebase()).auth)

  return <SessionContext.Provider value={{ ...session, reload: load, logout }}>{children}</SessionContext.Provider>
}

export const useSession = () => useContext(SessionContext)
