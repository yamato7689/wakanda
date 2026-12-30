import { useCallback, useEffect, useState } from 'react'
import { call } from '../../../../../shared/firebase'
import { useSession } from '../../../../../shared/session'
import Amount from '../../components/amount'
import ChargeFields, { readItems } from '../../components/charge-fields'
import Status from '../../components/status'
import { downloadAsAdmin } from '../../download'
import { addDays, formatDate, formatMoney, isLate, today } from '../../format'

const admin = (action, data) => call('billingAdmin', { action, data })

const Field = ({ label, hint, ...props }) => (
  <label className="block">
    <span className="label">{label}</span>
    <input type="text" required className="input mt-2 h-12" {...props} />
    {hint && <span className="mt-1.5 block text-xs text-vibranium-400">{hint}</span>}
  </label>
)

const Detail = ({ defaultValue }) => (
  <label className="block sm:col-span-2">
    <span className="label">Detalle (opcional)</span>
    <textarea name="detail" rows={3} maxLength={1000} className="input mt-2" defaultValue={defaultValue} />
    <span className="mt-1.5 block text-xs text-vibranium-400">
      Lo que incluye el cobro, una cosa por línea. Sale en la cuenta de cobro.
    </span>
  </label>
)

// «a@x.co, b@x.co» → ['a@x.co', 'b@x.co']
const splitEmails = (value) => value.split(/[\s,;]+/).filter(Boolean)
// «Google Cloud, Dominio» → ['Google Cloud', 'Dominio']
const splitNames = (value = '') => value.split(',').map((name) => name.trim()).filter(Boolean)

const CustomerSelect = ({ customers }) => (
  <label className="block">
    <span className="label">Cliente</span>
    <select name="customerId" required defaultValue="" className="input mt-2 h-12">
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

// Formulario que se envía a una acción. `secondary` agrega un segundo botón que
// guarda aunque falten campos; onSubmit lo distingue con values.partial.
const ActionForm = ({ title, intro, submit, secondary, onSubmit, onCancel, children }) => {
  const [busy, setBusy] = useState(false)
  const send = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)
    const values = { ...Object.fromEntries(formData), items: readItems(formData) }
    values.partial = e.nativeEvent.submitter?.value === 'partial'
    if (values.pesos) values.amountInCents = Number(values.pesos) * 100
    setBusy(true)
    // Si sale bien, el formulario se cierra
    if (!(await onSubmit(values))) setBusy(false)
  }
  return (
    <form onSubmit={send} className="mt-10 max-w-3xl rounded-lg bg-onyx-900 p-5 sm:p-8">
      <h2 className="heading">{title}</h2>
      {intro && <p className="mt-2 text-sm text-vibranium-300">{intro}</p>}
      <div className="mt-6 grid items-start gap-5 sm:grid-cols-2">{children}</div>
      <div className="mt-8 flex flex-wrap gap-2">
        <button type="submit" disabled={busy} className="btn-primary h-12 px-6 text-base disabled:opacity-60">
          {busy ? 'Guardando…' : submit}
        </button>
        {secondary && (
          <button
            type="submit"
            value="partial"
            formNoValidate
            disabled={busy}
            className="btn-ghost h-12 border border-onyx-600 text-base text-vibranium-100 disabled:opacity-60"
          >
            {secondary}
          </button>
        )}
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
      <ul className="mt-2 divide-y divide-onyx-700">{children}</ul>
    )}
  </section>
)

const fixedInCents = ({ amountInCents, items = [] }) => items.reduce((left, i) => left - i.amountInCents, amountInCents)

const Panel = () => {
  const [data, setData] = useState(null)
  const [notice, setNotice] = useState(null)
  const [voiding, setVoiding] = useState(null)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(null) // 'invoice' | 'subscription' | 'customer' | 'issuer' | 'review'
  const [downloading, setDownloading] = useState(null)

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

  const download = async (invoice) => {
    if (!data.issuer) {
      openForm('issuer')
      setNotice({ text: 'Antes de descargar, completa tus datos. Salen en todas las cuentas de cobro.' })
      document.querySelector('main')?.scrollIntoView({ behavior: 'smooth' })
      return
    }
    setNotice(null)
    setDownloading(invoice.id)
    try {
      await downloadAsAdmin(invoice)
    } catch (e) {
      setNotice({ error: true, text: e.message })
    }
    setDownloading(null)
  }

  const noticeView = notice && (
    <p role="status" className={`mt-8 rounded-lg bg-onyx-900 p-4 ${notice.error ? 'text-ember-400' : 'text-vibranium-200'}`}>
      {notice.text}
    </p>
  )
  if (!data) return noticeView || <p className="mt-6 text-vibranium-400">Cargando…</p>

  const customerName = (id) => data.customers.find((c) => c.id === id)?.name || 'Cliente'

  const drafts = data.invoices.filter((i) => i.status === 'draft')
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
  const edit = (name, item) => {
    openForm(name)
    setEditing(item)
    document.querySelector('main')?.scrollIntoView({ behavior: 'smooth' })
  }
  // Anular o descartar pide un segundo clic
  const voidButton = (invoice, label, done) => (
    <button
      className="btn-ghost px-2"
      onBlur={() => setVoiding(null)}
      onClick={() => {
        if (voiding !== invoice.id) return setVoiding(invoice.id)
        setVoiding(null)
        return run('voidInvoice', { id: invoice.id }, done)
      }}
    >
      {voiding === invoice.id ? '¿Seguro?' : label}
    </button>
  )

  return (
    <>
      <p className="mt-10 text-lg text-vibranium-200">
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
          ['issuer', 'Mis datos'],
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
      {form === 'issuer' && (
        <ActionForm
          title="Tus datos en la cuenta de cobro"
          submit="Guardar mis datos"
          onCancel={closeForm}
          onSubmit={(v) => run('saveIssuer', { ...v, notInvoicer: v.notInvoicer === 'on' }, 'Datos guardados.')}
        >
          <Field label="Nombre completo" name="name" maxLength={120} defaultValue={data.issuer?.name} />
          <Field
            label="Cédula o NIT"
            name="document"
            maxLength={60}
            placeholder="C.C. 1.234.567.890"
            defaultValue={data.issuer?.document}
          />
          <Field label="Ciudad" name="city" maxLength={120} defaultValue={data.issuer?.city} />
          <Field label="Dirección (opcional)" name="address" required={false} maxLength={120} defaultValue={data.issuer?.address} />
          <Field label="Teléfono" name="phone" maxLength={40} defaultValue={data.issuer?.phone} />
          <Field label="Correo (opcional)" name="email" type="email" required={false} defaultValue={data.issuer?.email} />
          <div className="sm:col-span-2">
            <Field label="Nota al pie (opcional)" name="note" required={false} maxLength={300} defaultValue={data.issuer?.note} />
          </div>
          <label className="flex items-start gap-3 sm:col-span-2">
            <input
              type="checkbox"
              name="notInvoicer"
              defaultChecked={data.issuer ? data.issuer.notInvoicer : true}
              className="mt-1 h-4 w-4 rounded border-onyx-600 text-kimoyo-600 focus:ring-kimoyo-400"
            />
            <span className="text-sm text-vibranium-300">
              Declaro que soy persona natural, que no soy responsable de IVA y que no estoy obligado a facturar. Sale al
              pie del documento; quítala si deja de ser tu caso.
            </span>
          </label>
        </ActionForm>
      )}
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
          <Field
            label="NIT o cédula (opcional)"
            name="document"
            required={false}
            maxLength={60}
            placeholder="NIT 900.123.456-7"
            defaultValue={editing?.document}
          />
          <Field label="Dirección (opcional)" name="address" required={false} maxLength={120} defaultValue={editing?.address} />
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
          intro={
            data.itemized &&
            'Cada mes el cobro queda por revisar: agregas los consumos, lo apruebas y solo entonces le llega al cliente.'
          }
          onSubmit={(v) =>
            run(
              'createSubscription',
              { ...v, consumptions: splitNames(v.consumptions) },
              data.itemized
                ? `Listo. El ${formatDate(v.firstBillingDate)} queda por revisar el primer cobro.`
                : `Listo. El primer cobro sale el ${formatDate(v.firstBillingDate)}.`
            )
          }
        >
          <CustomerSelect customers={data.customers} />
          <Field label="Servicio" name="concept" maxLength={120} placeholder="Uso mensual de la app" />
          <Field label="Valor fijo mensual (COP)" name="pesos" type="number" min="1" step="1" />
          <Field label="Primer cobro" name="firstBillingDate" type="date" min={today()} />
          {data.itemized && (
            <div className="sm:col-span-2">
              <Field
                label="Consumos que cambian cada mes (opcional)"
                name="consumptions"
                required={false}
                placeholder="Google Cloud, Dominio"
                hint="Solo los nombres, separados por coma. El valor lo escribes al revisar cada cobro."
              />
            </div>
          )}
          <Detail />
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
          {data.itemized ? (
            <ChargeFields label="Valor fijo (COP)">
              <Field label="Fecha límite" name="dueDate" type="date" min={today()} />
            </ChargeFields>
          ) : (
            <>
              <Field label="Valor (COP)" name="pesos" type="number" min="1" step="1" />
              <Field label="Fecha límite" name="dueDate" type="date" min={today()} />
            </>
          )}
          <Detail />
        </ActionForm>
      )}
      {form === 'review' && (
        <ActionForm
          key={editing.id}
          title={`Revisar cobro: ${editing.customerName}`}
          intro={`${editing.concept}. Al aprobarlo se envía a ${editing.customerEmail}.`}
          submit="Aprobar y enviar por correo"
          secondary="Guardar sin enviar"
          onCancel={closeForm}
          onSubmit={({ partial, ...v }) =>
            run(
              'reviewInvoice',
              { ...v, id: editing.id, send: !partial },
              partial ? 'Cambios guardados. El cobro sigue por revisar.' : 'Cobro aprobado y enviado por correo.'
            )
          }
        >
          <ChargeFields label="Valor fijo (COP)" pesos={fixedInCents(editing) / 100} items={editing.items}>
            <Field label="Fecha límite" name="dueDate" type="date" min={today()} defaultValue={addDays(today(), 5)} />
          </ChargeFields>
          <Detail defaultValue={editing.detail} />
        </ActionForm>
      )}
      {drafts.length > 0 && (
        <List title="Cobros por revisar">
          {drafts.map((i) => (
            <Row
              key={i.id}
              title={`${i.customerName} · ${i.concept}`}
              detail={`Cobro del ${formatDate(i.billingDate)}. El cliente todavía no lo ve.`}
            >
              <span className="text-vibranium-200">{formatMoney(i.amountInCents)}</span>
              <span className="flex">
                <button className="btn-primary" onClick={() => edit('review', i)}>
                  Revisar
                </button>
                {voidButton(i, 'Descartar', 'Cobro descartado. No se envió al cliente.')}
              </span>
            </Row>
          ))}
        </List>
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
        {data.invoices.filter((i) => i.status !== 'draft').map((i) => (
          <Row
            key={i.id}
            title={`${i.customerName} · ${i.concept}`}
            detail={i.status === 'pending' && i.emailError ? i.emailError : `Fecha límite: ${formatDate(i.dueDate)}`}
          >
            <Status invoice={i} />
            <span className="text-vibranium-200">{formatMoney(i.amountInCents)}</span>
            {i.status !== 'void' && (
              <button
                className="btn-ghost px-2 disabled:opacity-60"
                disabled={downloading === i.id}
                onClick={() => download(i)}
              >
                {downloading === i.id ? 'Preparando…' : 'Cuenta de cobro'}
              </button>
            )}
            {i.status === 'pending' && (
              <span className="flex">
                <button className="btn-ghost px-2" onClick={() => copyLink(i)}>
                  Copiar link
                </button>
                <button className="btn-ghost px-2" onClick={() => run('sendInvoice', { id: i.id }, 'Correo enviado.')}>
                  Reenviar
                </button>
                {voidButton(i, 'Anular', 'Cobro anulado.')}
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
            detail={[
              s.active ? `Próximo cobro: ${formatDate(s.nextBillingDate)}` : 'En pausa',
              s.consumptions?.length > 0 && `Más consumos: ${s.consumptions.join(', ')}`,
            ].filter(Boolean).join(' · ')}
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
              onClick={() => edit('customer', c)}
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
