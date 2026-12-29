const { randomBytes } = require('node:crypto')
const { today, isDate, addDays, nextMonth } = require('./dates')
const { checkoutUrl } = require('./wompi')
const { invoiceEmail } = require('./email')

const DAYS_TO_PAY = 5
const FINAL = ['APPROVED', 'DECLINED', 'VOIDED', 'ERROR']

class BillingError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code
  }
}
const invalid = (message) => new BillingError('invalid-argument', message)
const notFound = (message) => new BillingError('not-found', message)
const conflict = (message) => new BillingError('failed-precondition', message)

const text = (value, name, max = 120) => {
  const clean = typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : ''
  if (!clean || clean.length > max) throw invalid(`Revisa el campo «${name}».`)
  return clean
}
const email = (value) => {
  const clean = text(value, 'Correo', 200).toLowerCase()
  if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(clean)) throw invalid('El correo no es válido.')
  return clean
}
// Cuentas de Google con las que el cliente entra a ver sus pagos
const accessList = (value) => {
  if (!Array.isArray(value) || value.length > 20) throw invalid('Revisa los correos con acceso.')
  return [...new Set(value.map(email))]
}
// A los clientes creados antes de esta lista los identifica el correo de sus cobros
const accessOf = (customer) => customer.accessEmails || [customer.email]
const amount = (value) => {
  if (!Number.isSafeInteger(value) || value <= 0 || value % 100 !== 0) {
    throw invalid('El valor debe ser un número entero de pesos mayor que cero.')
  }
  return value
}
const docId = (value, name) => {
  if (typeof value !== 'string' || !/^[\w-]{1,100}$/.test(value)) throw invalid(`Revisa el campo «${name}».`)
  return value
}
const futureDate = (value, name, now) => {
  if (!isDate(value) || value < today(now)) throw invalid(`«${name}» debe ser hoy o una fecha futura.`)
  return value
}

// Lo que puede ver un cliente de su propio cobro
const publicInvoice = (inv) => ({
  concept: inv.concept,
  amountInCents: inv.amountInCents,
  dueDate: inv.dueDate,
  status: inv.status,
  paidAt: inv.paidAt || null,
  payToken: inv.payToken,
})

/**
 * Toda la lógica de cobros. Recibe sus dependencias para poder probarla:
 * db (Firestore), sendMail(mensaje), getTransaction(id) y config().
 */
const createBilling = ({ db, sendMail, getTransaction, config, now = () => new Date(), log = console }) => {
  const customers = db.collection('customers')
  const subscriptions = db.collection('subscriptions')
  const invoices = db.collection('invoices')
  const attempts = db.collection('attempts')

  const getCustomer = async (id) => {
    const snap = await customers.doc(docId(id, 'Cliente')).get()
    if (!snap.exists) throw notFound('Ese cliente no existe.')
    return { id: snap.id, ...snap.data() }
  }

  const newInvoice = (customer, { concept, amountInCents, dueDate, subscriptionId = null }) => ({
    customerId: customer.id,
    customerName: customer.name,
    customerEmail: customer.email,
    concept,
    amountInCents,
    currency: 'COP',
    dueDate,
    subscriptionId,
    status: 'pending',
    payToken: randomBytes(24).toString('base64url'),
    createdAt: now().toISOString(),
    emailedAt: null,
    emailError: null,
  })

  const sendInvoice = async (id) => {
    const ref = invoices.doc(docId(id, 'Cobro'))
    const snap = await ref.get()
    if (!snap.exists) throw notFound('Ese cobro no existe.')
    if (snap.data().status !== 'pending') throw conflict('Ese cobro ya no está pendiente.')
    try {
      await sendMail(invoiceEmail(snap.data(), config().appUrl))
    } catch (e) {
      log.error('No se pudo enviar el correo del cobro', id, e)
      await ref.update({ emailError: 'No se pudo enviar el correo.' })
      return { emailed: false }
    }
    await ref.update({ emailedAt: now().toISOString(), emailError: null })
    return { emailed: true }
  }

  const saveCustomer = async ({ id, ...data }) => {
    const customer = { name: text(data.name, 'Nombre'), email: email(data.email) }
    if (data.accessEmails !== undefined) customer.accessEmails = accessList(data.accessEmails)
    const same = await customers.where('email', '==', customer.email).get()
    if (same.docs.some((d) => d.id !== id)) throw conflict('Ya hay un cliente con ese correo.')
    if (!id) {
      const ref = await customers.add({ ...customer, createdAt: now().toISOString() })
      return { id: ref.id }
    }
    await getCustomer(id)
    await customers.doc(id).update(customer)
    // Los cobros pendientes siguen al cliente a su nuevo correo
    const pending = await invoices.where('customerId', '==', id).where('status', '==', 'pending').get()
    await Promise.all(
      pending.docs.map((d) => d.ref.update({ customerName: customer.name, customerEmail: customer.email }))
    )
    return { id }
  }

  const createSubscription = async (data) => {
    const customer = await getCustomer(data.customerId)
    const nextBillingDate = futureDate(data.firstBillingDate, 'Primer cobro', now())
    const ref = await subscriptions.add({
      customerId: customer.id,
      concept: text(data.concept, 'Servicio'),
      amountInCents: amount(data.amountInCents),
      billingDay: Number(nextBillingDate.slice(8)),
      nextBillingDate,
      active: true,
      createdAt: now().toISOString(),
    })
    return { id: ref.id }
  }

  const setSubscriptionActive = async ({ id, active }) => {
    if (typeof active !== 'boolean') throw invalid('Estado inválido.')
    const ref = subscriptions.doc(docId(id, 'Suscripción'))
    return db.runTransaction(async (t) => {
      const snap = await t.get(ref)
      if (!snap.exists) throw notFound('Esa suscripción no existe.')
      const { billingDay } = snap.data()
      let { nextBillingDate } = snap.data()
      // Al reactivar no se cobran los meses en que estuvo pausada
      if (active && !snap.data().active) {
        while (nextBillingDate < today(now())) nextBillingDate = nextMonth(nextBillingDate, billingDay)
      }
      t.update(ref, { active, nextBillingDate })
      return { nextBillingDate }
    })
  }

  const createInvoice = async (data) => {
    const customer = await getCustomer(data.customerId)
    const ref = await invoices.add(
      newInvoice(customer, {
        concept: text(data.concept, 'Concepto'),
        amountInCents: amount(data.amountInCents),
        dueDate: futureDate(data.dueDate, 'Fecha límite', now()),
      })
    )
    return { id: ref.id, ...(await sendInvoice(ref.id)) }
  }

  const voidInvoice = async ({ id }) => {
    const ref = invoices.doc(docId(id, 'Cobro'))
    await db.runTransaction(async (t) => {
      const snap = await t.get(ref)
      if (!snap.exists) throw notFound('Ese cobro no existe.')
      if (snap.data().status !== 'pending') throw conflict('Solo se pueden anular cobros pendientes.')
      t.update(ref, { status: 'void' })
    })
    return {}
  }

  const overview = async () => {
    const [c, s, i, issues] = await Promise.all([
      customers.orderBy('name').get(),
      subscriptions.get(),
      invoices.orderBy('createdAt', 'desc').limit(200).get(),
      attempts.where('needsReview', '==', true).get(),
    ])
    const list = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    return {
      customers: list(c).map((customer) => ({ ...customer, accessEmails: accessOf(customer) })),
      subscriptions: list(s),
      invoices: list(i),
      paymentsToReview: list(issues),
      testMode: config().publicKey.startsWith('pub_test_'),
      appUrl: config().appUrl,
    }
  }

  // Crea los cobros mensuales que toquen hoy. El id del cobro incluye la
  // fecha, así que repetir la tarea nunca cobra dos veces el mismo mes.
  const runMonthlyBilling = async () => {
    const date = today(now())
    const due = (await subscriptions.where('active', '==', true).get()).docs.filter(
      (d) => d.data().nextBillingDate <= date
    )
    for (const { ref } of due) {
      try {
        await db.runTransaction(async (t) => {
          const sub = (await t.get(ref)).data()
          if (!sub.active || sub.nextBillingDate > date) return
          const customer = await t.get(customers.doc(sub.customerId))
          t.create(
            invoices.doc(`${ref.id}_${sub.nextBillingDate}`),
            newInvoice(
              { id: customer.id, ...customer.data() },
              {
                concept: sub.concept,
                amountInCents: sub.amountInCents,
                dueDate: addDays(date, DAYS_TO_PAY),
                subscriptionId: ref.id,
              }
            )
          )
          t.update(ref, { nextBillingDate: nextMonth(sub.nextBillingDate, sub.billingDay) })
        })
      } catch (e) {
        // Una suscripción con problemas no debe frenar los demás cobros
        log.error('No se pudo crear el cobro mensual', ref.id, e)
      }
    }
    // Incluye los correos que fallaron en días anteriores
    const unsent = await invoices.where('status', '==', 'pending').where('emailedAt', '==', null).get()
    for (const d of unsent.docs) await sendInvoice(d.id)
  }

  const findByToken = async (token) => {
    if (typeof token !== 'string' || !/^[\w-]{32}$/.test(token)) throw notFound('Este link de pago no es válido.')
    const snap = await invoices.where('payToken', '==', token).limit(1).get()
    if (snap.empty) throw notFound('Este link de pago no es válido.')
    return snap.docs[0]
  }

  const getInvoice = async ({ token }) => publicInvoice((await findByToken(token)).data())

  // Los cobros de los clientes que autorizaron esta cuenta, o null si ninguno lo hizo
  const myInvoices = async (userEmail) => {
    const address = userEmail.toLowerCase()
    const [listed, billed] = await Promise.all([
      customers.where('accessEmails', 'array-contains', address).get(),
      customers.where('email', '==', address).get(),
    ])
    const allowed = new Set(
      [...listed.docs, ...billed.docs].filter((d) => accessOf(d.data()).includes(address)).map((d) => d.id)
    )
    if (allowed.size === 0) return null
    const found = await Promise.all([...allowed].map((id) => invoices.where('customerId', '==', id).get()))
    return found
      .flatMap((snap) => snap.docs.map((d) => d.data()))
      .filter((i) => i.status !== 'void')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(publicInvoice)
  }

  // Guarda en Firestore el estado real de una transacción de Wompi
  const applyTransaction = async (tx) => {
    if (!/^[\w-]{1,100}$/.test(tx?.reference || '')) return null
    const attemptRef = attempts.doc(tx.reference)
    return db.runTransaction(async (t) => {
      const attemptSnap = await t.get(attemptRef)
      if (!attemptSnap.exists) return null // pago ajeno a esta plataforma
      const attempt = attemptSnap.data()
      const invoiceRef = invoices.doc(attempt.invoiceId)
      const invoice = (await t.get(invoiceRef)).data()

      if (tx.amount_in_cents !== attempt.amountInCents || tx.currency !== 'COP') {
        log.error('El pago no coincide con el valor del cobro', tx.id)
        t.update(attemptRef, { needsReview: true, transactionId: tx.id, status: tx.status })
        return invoice
      }
      // Los avisos pueden llegar repetidos o en desorden
      const sameTx = attempt.transactionId === tx.id
      if (sameTx && attempt.status === tx.status) return invoice
      if (sameTx && FINAL.includes(attempt.status) && tx.status === 'PENDING') return invoice
      if (attempt.status === 'APPROVED' && !(sameTx && tx.status === 'VOIDED')) return invoice

      const update = { transactionId: tx.id, status: tx.status, updatedAt: now().toISOString() }
      if (tx.status === 'APPROVED') {
        if (invoice.status === 'pending') {
          const paid = { status: 'paid', paidAt: now().toISOString(), transactionId: tx.id }
          t.update(invoiceRef, paid)
          Object.assign(invoice, paid)
        } else {
          // Pagó dos veces, o pagó un cobro ya anulado: hay que revisarlo
          update.needsReview = true
          log.error('Pago aprobado sobre un cobro que no estaba pendiente', tx.id)
        }
      } else if (tx.status === 'VOIDED') {
        update.needsReview = false
        if (invoice.status === 'paid' && invoice.transactionId === tx.id) {
          const reopened = { status: 'pending', paidAt: null, transactionId: null }
          t.update(invoiceRef, reopened)
          Object.assign(invoice, reopened)
        }
      }
      t.update(attemptRef, update)
      return invoice
    })
  }

  const createCheckout = async ({ token }) => {
    const { id } = await findByToken(token)
    // Un pago por PSE puede tardar; se consulta para no cobrar dos veces
    const open = await attempts.where('invoiceId', '==', id).where('status', '==', 'PENDING').get()
    for (const d of open.docs) {
      const tx = await getTransaction(d.data().transactionId)
      if (!tx) continue
      await applyTransaction(tx)
      if (tx.status === 'PENDING') {
        throw conflict('Tu pago anterior todavía se está procesando. Espera unos minutos y vuelve a revisar.')
      }
    }
    const invoice = (await invoices.doc(id).get()).data()
    if (invoice.status === 'paid') throw conflict('Este cobro ya está pagado.')
    if (invoice.status !== 'pending') throw conflict('Este cobro fue anulado.')

    // Wompi no permite reutilizar una referencia: cada intento lleva la suya
    const reference = `WK-${randomBytes(12).toString('hex')}`
    await attempts.doc(reference).create({
      invoiceId: id,
      customerName: invoice.customerName,
      concept: invoice.concept,
      amountInCents: invoice.amountInCents,
      status: 'CREATED',
      transactionId: null,
      createdAt: now().toISOString(),
    })
    const { publicKey, integritySecret, appUrl } = config()
    return {
      url: checkoutUrl({
        publicKey,
        integritySecret,
        reference,
        amountInCents: invoice.amountInCents,
        redirectUrl: `${appUrl}/pago/resultado`,
        customer: { email: invoice.customerEmail, name: invoice.customerName },
      }),
    }
  }

  const confirmTransaction = async (transactionId) => {
    if (typeof transactionId !== 'string' || !/^[\w-]{1,100}$/.test(transactionId)) {
      throw notFound('No encontramos ese pago.')
    }
    const tx = await getTransaction(transactionId)
    const invoice = tx && (await applyTransaction(tx))
    if (!invoice) throw notFound('No encontramos ese pago.')
    return { transactionStatus: tx.status, invoice: publicInvoice(invoice) }
  }

  // Los datos del evento solo dicen qué transacción cambió; el estado y el
  // valor se leen siempre de la API de Wompi.
  const handleEvent = async (event) => {
    if (event.event !== 'transaction.updated') return
    const tx = await getTransaction(event.data.transaction.id)
    if (!tx) throw new Error('Wompi avisó de una transacción que no se pudo consultar')
    await applyTransaction(tx)
  }

  return {
    saveCustomer, createSubscription, setSubscriptionActive, createInvoice, sendInvoice, voidInvoice,
    overview, runMonthlyBilling, getInvoice, myInvoices, createCheckout, confirmTransaction, handleEvent,
  }
}

module.exports = { createBilling, BillingError, email }
