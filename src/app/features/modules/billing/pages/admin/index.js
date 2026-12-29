import { useCallback, useEffect, useState } from 'react'
import { call } from '../../../../../shared/firebase'
import { useSession } from '../../../../../shared/session'
import Amount from '../../components/amount'
import Status from '../../components/status'
import { formatDate, formatMoney, isLate, today } from '../../format'

const admin = (action, data) => call('billingAdmin', { action, data })

const Field = ({ label, hint, ...props }) => (
  <label className="block">
    <span className="label">{label}</span>
    <input type="text" required className="input-dark mt-2 h-12" {...props} />
    {hint && <span className="mt-1.5 block text-xs text-vibranium-400">{hint}</span>}
  </label>
)

// «a@x.co, b@x.co» → ['a@x.co', 'b@x.co']
const splitEmails = (value) => value.split(/[\s,;]+/).filter(Boolean)

const CustomerSelect = ({ customers }) => (
  <label className="block">
    <span className="label">Cliente</span>
    <select name="customerId" required defaultValue="" className="input-dark mt-2 h-12">
      <option value="" disabled>
        Elige un cliente
      </option>
      {customers.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </select>
  </label>
)

// Formulario que se envía a una acción
const ActionForm = ({ title, submit, onSubmit, onCancel, children }) => {
  const [busy, setBusy] = useState(false)
  const send = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const values = Object.fromEntries(new FormData(form))
    if (values.pesos) values.amountInCents = Number(values.pesos) * 100
    setBusy(true)
    // Si sale bien, el formulario se cierra
    if (!(await onSubmit(values))) setBusy(false)
  }
  return (
    <form onSubmit={send} className="mt-10 max-w-3xl rounded-lg bg-onyx-900 p-5 sm:p-8">
      <h2 className="heading">{title}</h2>
      <div className="mt-6 grid items-start gap-5 sm:grid-cols-2">{children}</div>
      <div className="mt-8 flex flex-wrap gap-2">
        <button type="submit" disabled={busy} className="btn-primary h-12 px-6 text-base disabled:opacity-60">
          {busy ? 'Guardando…' : submit}
        </button>
        <button type="button" className="btn-ghost h-12 text-base" onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </form>
  )
}

const Row = ({ title, detail, children }) => (
  <li className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4">
    <div className="min-w-0 flex-1 basis-full sm:basis-56">
      <p className="text-vibranium-100">{title}</p>
      <p className="mt-0.5 break-words text-sm text-vibranium-300">{detail}</p>
    </div>
    {children}
  </li>
)

const List = ({ title, empty, children }) => (
  <section className="mt-16">
    <h2 className="heading">{title}</h2>
    {children.length === 0 ? (
      <p className="mt-3 text-sm text-vibranium-400">{empty}</p>
    ) : (
      <ul className="mt-4 divide-y divide-onyx-600 border-y border-onyx-600">{children}</ul>
    )}
  </section>
)

const Panel = () => {
  const [data, setData] = useState(null)
  const [notice, setNotice] = useState(null)
  const [voiding, setVoiding] = useState(null)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(null) // 'invoice' | 'subscription' | 'customer'

  const refresh = useCallback(async () => setData(await admin('overview')), [])
  useEffect(() => {
    refresh().catch((e) => setNotice({ error: true, text: e.message }))
  }, [refresh])

  const run = async (action, values, done) => {
    setNotice(null)
    try {
      const result = await admin(action, values)
      setNotice(
        result.emailed === false
          ? { error: true, text: 'El cobro quedó guardado, pero no se pudo enviar el correo. Puedes reenviarlo desde la lista.' }
          : { text: done }
      )
      setForm(null)
      setEditing(null)
      await refresh()
      return true
    } catch (e) {
      setNotice({ error: true, text: e.message })
      return false
    }
  }

  const copyLink = async (invoice) => {
    try {
      // La dirección para clientes la define APP_URL en el servidor
      const base = data.appUrl || window.location.origin
      await navigator.clipboard.writeText(`${base}/pagar/${invoice.payToken}`)
      setNotice({ text: 'Link de pago copiado.' })
    } catch {
      setNotice({ error: true, text: 'No se pudo copiar el link.' })
    }
  }

  const noticeView = notice && (
    <p role="status" className={`mt-8 rounded-lg bg-onyx-900 p-4 ${notice.error ? 'text-ember-400' : 'text-vibranium-200'}`}>
      {notice.text}
    </p>
  )
  if (!data) return noticeView || <p className="mt-6 text-vibranium-400">Cargando…</p>

  const customerName = (id) => data.customers.find((c) => c.id === id)?.name || 'Cliente'

  const pending = data.invoices.filter((i) => i.status === 'pending')
  const late = pending.filter((i) => isLate(i.dueDate)).length
  const closeForm = () => {
    setForm(null)
    setEditing(null)
  }
  const openForm = (name) => {
    closeForm()
    setNotice(null)
    setForm(name)
  }

  return (
    <>
      <p className="mt-10 text-xl text-vibranium-200">
        {pending.length === 0
          ? 'No hay cobros pendientes.'
          : `Por cobrar en ${pending.length} ${pending.length === 1 ? 'cobro' : 'cobros'}`}
        {late > 0 && <span className="text-ember-400">, {late === 1 ? '1 vencido' : `${late} vencidos`}</span>}
      </p>
      {pending.length > 0 && (
        <Amount cents={pending.reduce((sum, i) => sum + i.amountInCents, 0)} className="mt-3" />
      )}
      {data.testMode && (
        <p className="mt-6 text-ember-400">Modo de prueba de Wompi: los pagos no mueven dinero real.</p>
      )}

      <div className="mt-10 flex flex-wrap gap-2">
        {[
          ['invoice', 'Nuevo cobro'],
          ['subscription', 'Nuevo cobro mensual'],
          ['customer', 'Nuevo cliente'],
        ].map(([name, label], n) => (
          <button
            key={name}
            aria-expanded={form === name && !editing}
            className={`h-12 px-6 text-base ${n === 0 ? 'btn-primary' : 'btn-ghost border border-onyx-600 text-vibranium-100'}`}
            onClick={() => openForm(name)}
          >
            {label}
          </button>
        ))}
      </div>
      {noticeView}
      {form === 'customer' && (
        <ActionForm
          key={editing?.id || 'new'}
          title={editing ? 'Editar cliente' : 'Nuevo cliente'}
          submit={editing ? 'Guardar cambios' : 'Agregar cliente'}
          onCancel={closeForm}
          onSubmit={(v) =>
            run('saveCustomer', { ...v, accessEmails: splitEmails(v.accessEmails), id: editing?.id }, 'Cliente guardado.')
          }
        >
          <Field label="Nombre" name="name" maxLength={120} defaultValue={editing?.name} />
          <Field label="Correo para los cobros" name="email" type="email" defaultValue={editing?.email} />
          <div className="sm:col-span-2">
            <Field
              label="Cuentas de Google que pueden entrar"
              name="accessEmails"
              required={false}
              defaultValue={editing?.accessEmails?.join(', ')}
              hint="Separa varias con coma. Sin ninguna, el cliente solo paga desde el link del correo."
            />
          </div>
        </ActionForm>
      )}
      {form === 'subscription' && (
        <ActionForm
          title="Nuevo cobro mensual"
          submit="Programar cobro mensual"
          onCancel={closeForm}
          onSubmit={(v) =>
            run('createSubscription', v, `Listo. El primer cobro sale el ${formatDate(v.firstBillingDate)}.`)
          }
        >
          <CustomerSelect customers={data.customers} />
          <Field label="Servicio" name="concept" maxLength={120} placeholder="Uso mensual de la app" />
          <Field label="Valor mensual (COP)" name="pesos" type="number" min="1" step="1" />
          <Field label="Primer cobro" name="firstBillingDate" type="date" min={today()} />
        </ActionForm>
      )}
      {form === 'invoice' && (
        <ActionForm
          title="Nuevo cobro"
          submit="Crear y enviar por correo"
          onCancel={closeForm}
          onSubmit={(v) => run('createInvoice', v, 'Cobro creado y enviado por correo.')}
        >
          <CustomerSelect customers={data.customers} />
          <Field label="Concepto" name="concept" maxLength={120} />
          <Field label="Valor (COP)" name="pesos" type="number" min="1" step="1" />
          <Field label="Fecha límite" name="dueDate" type="date" min={today()} />
        </ActionForm>
      )}
      {data.paymentsToReview.length > 0 && (
        <List title="Pagos por revisar">
          {data.paymentsToReview.map((p) => (
            <Row
              key={p.id}
              title={`${p.customerName} · ${p.concept}`}
              detail={`Pago repetido o que no coincide con el cobro. Revísalo en Wompi: ${p.transactionId}`}
            >
              <span className="text-vibranium-200">{formatMoney(p.amountInCents)}</span>
            </Row>
          ))}
        </List>
      )}

      <List title="Todos los cobros" empty="Todavía no hay cobros.">
        {data.invoices.map((i) => (
          <Row
            key={i.id}
            title={`${i.customerName} · ${i.concept}`}
            detail={i.status === 'pending' && i.emailError ? i.emailError : `Fecha límite: ${formatDate(i.dueDate)}`}
          >
            <Status invoice={i} />
            <span className="text-vibranium-200">{formatMoney(i.amountInCents)}</span>
            {i.status === 'pending' && (
              <span className="flex">
                <button className="btn-ghost px-2" onClick={() => copyLink(i)}>
                  Copiar link
                </button>
                <button className="btn-ghost px-2" onClick={() => run('sendInvoice', { id: i.id }, 'Correo enviado.')}>
                  Reenviar
                </button>
                <button
                  className="btn-ghost px-2"
                  onBlur={() => setVoiding(null)}
                  onClick={() => {
                    if (voiding !== i.id) return setVoiding(i.id)
                    setVoiding(null)
                    return run('voidInvoice', { id: i.id }, 'Cobro anulado.')
                  }}
                >
                  {voiding === i.id ? '¿Seguro?' : 'Anular'}
                </button>
              </span>
            )}
          </Row>
        ))}
      </List>

      <List title="Cobros mensuales" empty="Todavía no hay cobros mensuales.">
        {data.subscriptions.map((s) => (
          <Row
            key={s.id}
            title={`${customerName(s.customerId)} · ${s.concept}`}
            detail={s.active ? `Próximo cobro: ${formatDate(s.nextBillingDate)}` : 'En pausa'}
          >
            <span className="text-vibranium-200">{formatMoney(s.amountInCents)}</span>
            <button
              className="btn-ghost px-2"
              onClick={() =>
                run(
                  'setSubscriptionActive',
                  { id: s.id, active: !s.active },
                  s.active ? 'Cobro mensual en pausa.' : 'Cobro mensual reactivado.'
                )
              }
            >
              {s.active ? 'Pausar' : 'Reactivar'}
            </button>
          </Row>
        ))}
      </List>

      <List title="Clientes" empty="Agrega tu primer cliente para empezar a cobrar.">
        {data.customers.map((c) => (
          <Row
            key={c.id}
            title={c.name}
            detail={
              c.accessEmails?.length > 0
                ? `Cobros a ${c.email} · Entran con Google: ${c.accessEmails.join(', ')}`
                : `Cobros a ${c.email} · Nadie entra con Google`
            }
          >
            <button
              className="btn-ghost px-2"
              onClick={() => {
                openForm('customer')
                setEditing(c)
                document.querySelector('main')?.scrollIntoView({ behavior: 'smooth' })
              }}
            >
              Editar
            </button>
          </Row>
        ))}
      </List>
    </>
  )
}

const Admin = () => {
  const { admin: isAdmin } = useSession()
  return (
    <div>
      <h1 className="title">Cobros</h1>
      {isAdmin ? <Panel /> : <p className="mt-6 text-vibranium-300">Tu cuenta no administra los cobros.</p>}
    </div>
  )
}

export default Admin
