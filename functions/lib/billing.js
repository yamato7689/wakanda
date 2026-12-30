const { randomBytes } = require('node:crypto')
const { today, isDate, addDays, nextMonth } = require('./dates')
const { checkoutUrl } = require('./wompi')
const { invoiceEmail, reviewEmail } = require('./email')
const { invoiceDocument, documentFilename } = require('./document')
const { invoiceLines } = require('./lines')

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
const optional = (value, name, max = 120) =>
  value === undefined || value === null || value === '' ? '' : text(value, name, max)
// Varias líneas: se conservan los saltos y se quitan las vacías
const detailText = (value) => {
  if (value === undefined || value === null) return ''
  if (typeof value !== 'string' || value.length > 1000) throw invalid('Revisa el campo «Detalle».')
  return value.split(/\r?\n/).map((line) => line.trim().replace(/\s+/g, ' ')).filter(Boolean).join('\n')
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
// Consumos que se suman al valor fijo. Mientras el cobro es un borrador pueden
// quedar en cero, a la espera de su valor.
const itemList = (value, { draft = false } = {}) => {
  if (value === undefined) return []
  if (!Array.isArray(value) || value.length > 20) throw invalid('Revisa los consumos.')
  return value.map((item) => {
    const concept = text(item?.concept, 'Consumo')
    if (draft && item.amountInCents === 0) return { concept, amountInCents: 0 }
    try {
      return { concept, amountInCents: amount(item.amountInCents) }
    } catch {
      throw invalid(`Escribe el valor de «${concept}» o quita esa línea.`)
    }
  })
}
const conceptList = (value) => {
  if (value === undefined) return []
  if (!Array.isArray(value) || value.length > 20) throw invalid('Revisa los consumos.')
  return value.map((concept) => text(concept, 'Consumo'))
}
// El total siempre se calcula aquí, nunca se recibe
const charge = (data, options) => {
  const items = itemList(data.items, options)
  return { items, amountInCents: amount(items.reduce((sum, i) => sum + i.amountInCents, amount(data.amountInCents))) }
}
const docId = (value, name) => {
  if (typeof value !== 'string' || !/^[\w-]{1,100}$/.test(value)) throw invalid(`Revisa el campo «${name}».`)
  return value
}
const futureDate = (value, name, now) => {
  if (!isDate(value) || value < today(now)) throw invalid(`«${name}» debe ser hoy o una fecha futura.`)
  return value
}

// Lo que puede ver un cliente de su propio cobro. `document` dice si ya se
// puede descargar la cuenta de cobro.
const publicInvoice = (inv, document = false) => ({
  document: document && inv.status !== 'void',
  concept: inv.concept,
  amountInCents: inv.amountInCents,
  lines: inv.items?.length ? invoiceLines(inv) : [],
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
  // Datos de quien cobra. Viven en Firestore porque el repositorio es público
  const issuerRef = db.collection('settings').doc('issuer')
  const counterRef = db.collection('settings').doc('documentCounter')
  const hasIssuer = async () => (await issuerRef.get()).exists

  const getCustomer = async (id) => {
    const snap = await customers.doc(docId(id, 'Cliente')).get()
    if (!snap.exists) throw notFound('Ese cliente no existe.')
    return { id: snap.id, ...snap.data() }
  }

  const newInvoice = (customer, { concept, detail = '', items = [], amountInCents, dueDate, subscriptionId = null }) => ({
    customerId: customer.id,
    customerName: customer.name,
    customerEmail: customer.email,
    concept,
    detail,
    items,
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
    if (data.document !== undefined) customer.document = optional(data.document, 'NIT o cédula', 60)
    if (data.address !== undefined) customer.address = optional(data.address, 'Dirección')
    const same = await customers.where('email', '==', customer.email).get()
    if (same.docs.some((d) => d.id !== id)) throw conflict('Ya hay un cliente con ese correo.')
    if (!id) {
      const ref = await customers.add({ ...customer, createdAt: now().toISOString() })
      return { id: ref.id }
    }
    await getCustomer(id)
    await customers.doc(id).update(customer)
    // Los cobros abiertos siguen al cliente a su nuevo correo
    const billed = await invoices.where('customerId', '==', id).get()
    await Promise.all(
      billed.docs
        .filter((d) => ['draft', 'pending'].includes(d.data().status))
        .map((d) => d.ref.update({ customerName: customer.name, customerEmail: customer.email }))
    )
    return { id }
  }

  const createSubscription = async (data) => {
    const customer = await getCustomer(data.customerId)
    const nextBillingDate = futureDate(data.firstBillingDate, 'Primer cobro', now())
    const ref = await subscriptions.add({
      customerId: customer.id,
      concept: text(data.concept, 'Servicio'),
      detail: detailText(data.detail),
      amountInCents: amount(data.amountInCents),
      consumptions: conceptList(data.consumptions),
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
        detail: detailText(data.detail),
        ...charge(data),
        dueDate: futureDate(data.dueDate, 'Fecha límite', now()),
      })
    )
    return { id: ref.id, ...(await sendInvoice(ref.id)) }
  }

  // Revisión de un cobro mensual antes de que el cliente lo vea. Con `send` se
  // aprueba y sale el correo; sin él, solo se guardan los cambios.
  const reviewInvoice = async ({ id, send, ...data }) => {
    if (typeof send !== 'boolean') throw invalid('Revisión inválida.')
    const ref = invoices.doc(docId(id, 'Cobro'))
    const changes = { detail: detailText(data.detail), ...charge(data, { draft: !send }) }
    if (send) {
      changes.status = 'pending'
      changes.dueDate = futureDate(data.dueDate, 'Fecha límite', now())
      changes.issuedAt = now().toISOString()
    }
    await db.runTransaction(async (t) => {
      const snap = await t.get(ref)
      if (!snap.exists) throw notFound('Ese cobro no existe.')
      if (snap.data().status !== 'draft') throw conflict('Ese cobro ya no está por revisar.')
      t.update(ref, changes)
      // El próximo mes el borrador trae estos mismos consumos, sin valor
      if (send) {
        t.update(subscriptions.doc(snap.data().subscriptionId), { consumptions: changes.items.map((i) => i.concept) })
      }
    })
    return send ? sendInvoice(id) : {}
  }

  const voidInvoice = async ({ id }) => {
    const ref = invoices.doc(docId(id, 'Cobro'))
    await db.runTransaction(async (t) => {
      const snap = await t.get(ref)
      if (!snap.exists) throw notFound('Ese cobro no existe.')
      if (!['draft', 'pending'].includes(snap.data().status)) throw conflict('Solo se pueden anular cobros pendientes.')
      t.update(ref, { status: 'void' })
    })
    return {}
  }

  const saveIssuer = async (data) => {
    await issuerRef.set({
      name: text(data.name, 'Nombre completo'),
      document: text(data.document, 'Cédula o NIT', 60),
      city: text(data.city, 'Ciudad'),
      address: optional(data.address, 'Dirección'),
      phone: text(data.phone, 'Teléfono', 40),
      email: data.email ? email(data.email) : '',
      note: optional(data.note, 'Nota al pie', 300),
      notInvoicer: data.notInvoicer === true,
    })
    return {}
  }

  // La cuenta de cobro de un cobro. El número se asigna la primera vez que
  // alguien la genera y no vuelve a cambiar.
  const buildDocument = async (id) => {
    const ref = invoices.doc(id)
    const { invoice, issuer, number } = await db.runTransaction(async (t) => {
      const [snap, issuerSnap, counter] = await t.getAll(ref, issuerRef, counterRef)
      if (!snap.exists) throw notFound('Ese cobro no existe.')
      if (snap.data().status === 'void') throw conflict('Este cobro fue anulado.')
      if (snap.data().status === 'draft') throw conflict('Aprueba el cobro antes de descargar el documento.')
      if (!issuerSnap.exists) throw conflict('La cuenta de cobro todavía no está disponible.')
      let number = snap.data().documentNumber
      if (!number) {
        number = (counter.data()?.last || 0) + 1
        t.set(counterRef, { last: number })
        t.update(ref, { documentNumber: number })
      }
      return { invoice: snap.data(), issuer: issuerSnap.data(), number }
    })
    const saved = (await customers.doc(invoice.customerId).get()).data() || {}
    const customer = {
      name: invoice.customerName,
      email: invoice.customerEmail,
      document: saved.document,
      address: saved.address,
    }
    const pdf = await invoiceDocument({
      number, issuer, customer, invoice, payUrl: `${config().appUrl}/pagar/${invoice.payToken}`,
    })
    return { filename: documentFilename({ number, customer }), pdf: pdf.toString('base64') }
  }

  const overview = async () => {
    const [c, s, i, issues, issuer] = await Promise.all([
      customers.orderBy('name').get(),
      subscriptions.get(),
      invoices.orderBy('createdAt', 'desc').limit(200).get(),
      attempts.where('needsReview', '==', true).get(),
      issuerRef.get(),
    ])
    const list = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    return {
      customers: list(c).map((customer) => ({ ...customer, accessEmails: accessOf(customer) })),
      subscriptions: list(s),
      invoices: list(i),
      paymentsToReview: list(issues),
      issuer: issuer.data() || null,
      testMode: config().publicKey.startsWith('pub_test_'),
      appUrl: config().appUrl,
      // La página se publica antes que las funciones: así sabe que ya puede
      // ofrecer los consumos y la revisión
      itemized: true,
    }
  }

  // Avisa a quien administra que hay cobros esperando su revisión. Si el correo
  // falla, se intenta de nuevo al día siguiente.
  const notifyDrafts = async () => {
    const drafts = (await invoices.where('status', '==', 'draft').get()).docs
    const fresh = drafts.filter((d) => !d.data().noticedAt)
    const { adminEmails, appUrl } = config()
    if (fresh.length === 0 || adminEmails.length === 0) return
    try {
      await sendMail(reviewEmail(drafts.map((d) => d.data()), adminEmails, appUrl))
    } catch (e) {
      log.error('No se pudo avisar de los cobros por revisar', e)
      return
    }
    await Promise.all(fresh.map((d) => d.ref.update({ noticedAt: now().toISOString() })))
  }

  // Crea como borradores los cobros mensuales que toquen hoy: el cliente no los
  // ve ni recibe correo hasta que se aprueben. El id del cobro incluye la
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
            {
              ...newInvoice(
                { id: customer.id, ...customer.data() },
                {
                  concept: sub.concept,
                  detail: sub.detail,
                  items: (sub.consumptions || []).map((concept) => ({ concept, amountInCents: 0 })),
                  amountInCents: sub.amountInCents,
                  dueDate: addDays(date, DAYS_TO_PAY),
                  subscriptionId: ref.id,
                }
              ),
              status: 'draft',
              billingDate: sub.nextBillingDate,
            }
          )
          t.update(ref, { nextBillingDate: nextMonth(sub.nextBillingDate, sub.billingDay) })
        })
      } catch (e) {
        // Una suscripción con problemas no debe frenar los demás cobros
        log.error('No se pudo crear el cobro mensual', ref.id, e)
      }
    }
    await notifyDrafts()
    // Los cobros ya aprobados cuyo correo falló
    const unsent = await invoices.where('status', '==', 'pending').where('emailedAt', '==', null).get()
    for (const d of unsent.docs) await sendInvoice(d.id)
  }

  const findByToken = async (token) => {
    if (typeof token !== 'string' || !/^[\w-]{32}$/.test(token)) throw notFound('Este link de pago no es válido.')
    const snap = await invoices.where('payToken', '==', token).limit(1).get()
    if (snap.empty || snap.docs[0].data().status === 'draft') throw notFound('Este link de pago no es válido.')
    return snap.docs[0]
  }

  const getInvoice = async ({ token }) => {
    const [found, ready] = await Promise.all([findByToken(token), hasIssuer()])
    return publicInvoice(found.data(), ready)
  }

  // Los clientes que autorizaron esta cuenta
  const customersOf = async (userEmail) => {
    const address = userEmail.toLowerCase()
    const [listed, billed] = await Promise.all([
      customers.where('accessEmails', 'array-contains', address).get(),
      customers.where('email', '==', address).get(),
    ])
    return new Set(
      [...listed.docs, ...billed.docs].filter((d) => accessOf(d.data()).includes(address)).map((d) => d.id)
    )
  }

  // El documento lleva la cédula y el teléfono de quien cobra: tener el link de
  // pago no basta, hay que entrar con una cuenta autorizada por ese cliente
  const getDocument = async ({ token }, userEmail) => {
    const [found, allowed] = await Promise.all([findByToken(token), customersOf(userEmail)])
    if (!allowed.has(found.data().customerId)) {
      throw new BillingError('permission-denied', 'Esta cuenta no tiene acceso a ese documento.')
    }
    return buildDocument(found.id)
  }

  // Los cobros de esos clientes, o null si ninguno autorizó esta cuenta
  const myInvoices = async (userEmail) => {
    const allowed = await customersOf(userEmail)
    if (allowed.size === 0) return null
    const [ready, ...found] = await Promise.all([
      hasIssuer(),
      ...[...allowed].map((id) => invoices.where('customerId', '==', id).get()),
    ])
    return found
      .flatMap((snap) => snap.docs.map((d) => d.data()))
      .filter((i) => !['draft', 'void'].includes(i.status))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((i) => publicInvoice(i, ready))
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
    return { transactionStatus: tx.status, invoice: publicInvoice(invoice, await hasIssuer()) }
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
    saveCustomer, createSubscription, setSubscriptionActive, createInvoice, sendInvoice, reviewInvoice,
    voidInvoice,
    saveIssuer, invoiceDocument: ({ id }) => buildDocument(docId(id, 'Cobro')), getDocument,
    overview, runMonthlyBilling, getInvoice, myInvoices, createCheckout, confirmTransaction, handleEvent,
  }
}

module.exports = { createBilling, BillingError, email }
