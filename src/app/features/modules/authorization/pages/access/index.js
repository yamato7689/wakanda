import { useCallback, useEffect, useState } from 'react'
import { call } from '../../../../../shared/firebase'
import { useSession } from '../../../../../shared/session'

const Members = () => {
  const [members, setMembers] = useState(null)
  const [notice, setNotice] = useState(null)
  const [busy, setBusy] = useState(false)
  const [removing, setRemoving] = useState(null)

  const run = useCallback(async (action, data, done) => {
    setBusy(true)
    setNotice(null)
    try {
      setMembers((await call('familyAdmin', { action, data })).members)
      if (done) setNotice({ text: done })
      return true
    } catch (e) {
      setNotice({ error: true, text: e.message })
      return false
    } finally {
      setBusy(false)
    }
  }, [])

  useEffect(() => {
    run('list')
  }, [run])

  const add = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const email = new FormData(form).get('email')
    if (await run('add', { email }, `${email} ya puede entrar.`)) form.reset()
  }

  return (
    <>
      <form onSubmit={add} className="mt-12 flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="block flex-1">
          <span className="label">Correo del familiar</span>
          <input name="email" type="email" required className="input-dark mt-2 h-12" />
        </label>
        <button type="submit" disabled={busy} className="btn-primary h-12 px-6 text-base disabled:opacity-50">
          Dar acceso
        </button>
      </form>
      {notice && (
        <p role="status" className={`mt-4 text-sm ${notice.error ? 'text-ember-400' : 'text-vibranium-200'}`}>
          {notice.text}
        </p>
      )}

      <h2 className="heading mt-16">Con acceso</h2>
      {!members && !notice && <p className="mt-3 text-sm text-vibranium-400">Cargando…</p>}
      {members?.length === 0 && (
        <p className="mt-3 text-sm text-vibranium-400">Por ahora solo entra quien administra.</p>
      )}
      {members?.length > 0 && (
        <ul className="mt-4 divide-y divide-onyx-600 border-y border-onyx-600">
          {members.map(({ email }) => (
            <li key={email} className="flex items-center gap-4 py-4">
              <span className="min-w-0 flex-1 truncate text-vibranium-100">{email}</span>
              <button
                className="btn-ghost px-2"
                disabled={busy}
                onBlur={() => setRemoving(null)}
                onClick={() => {
                  if (removing !== email) return setRemoving(email)
                  setRemoving(null)
                  return run('remove', { email }, `${email} ya no puede entrar.`)
                }}
              >
                {removing === email ? '¿Seguro?' : 'Quitar acceso'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

const Access = () => {
  const { admin } = useSession()
  return (
    <div className="max-w-3xl">
      <h1 className="title">Acceso</h1>
      <p className="mt-6 max-w-xl text-xl leading-snug text-vibranium-200">
        Estas personas de la familia entran a los módulos con Google o con un enlace a su correo. Tus clientes no necesitan estar aquí.
      </p>
      {admin ? <Members /> : <p className="mt-6 text-vibranium-300">Tu cuenta no puede cambiar quién tiene acceso.</p>}
    </div>
  )
}

export default Access
