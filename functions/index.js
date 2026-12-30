const { initializeApp } = require('firebase-admin/app')
const { getFirestore } = require('firebase-admin/firestore')
const { setGlobalOptions } = require('firebase-functions/v2')
const { onCall, onRequest, HttpsError } = require('firebase-functions/v2/https')
const { onSchedule } = require('firebase-functions/v2/scheduler')
const { defineSecret, defineString } = require('firebase-functions/params')
const { createBilling, BillingError } = require('./lib/billing')
const { createFamily } = require('./lib/family')
const { fetchTransaction, isValidEvent } = require('./lib/wompi')
const { createMailer } = require('./lib/email')

initializeApp()
setGlobalOptions({ region: 'us-central1', maxInstances: 5 })

const WOMPI_PUBLIC_KEY = defineString('WOMPI_PUBLIC_KEY', { description: 'Llave pública de Wompi (pub_test_… o pub_prod_…)' })
const ADMIN_EMAILS = defineString('ADMIN_EMAILS', { description: 'Correos que administran los cobros, separados por coma' })
const MAIL_FROM = defineString('MAIL_FROM', { description: 'Remitente de los correos, por ejemplo: Tu Nombre <tu@correo.com>' })
const APP_URL = defineString('APP_URL', { default: 'https://payments.jonnathan.dev', description: 'Dirección que ven los clientes en los correos y al volver de Wompi' })

const WOMPI_PRIVATE_KEY = defineSecret('WOMPI_PRIVATE_KEY')
const WOMPI_INTEGRITY_SECRET = defineSecret('WOMPI_INTEGRITY_SECRET')
const WOMPI_EVENTS_SECRET = defineSecret('WOMPI_EVENTS_SECRET')
const SMTP_URL = defineSecret('SMTP_URL')

// Cada función declara solo los secretos que usa; Firebase no deja leer los demás
const billing = createBilling({
  db: getFirestore(),
  sendMail: (message) => createMailer({ smtpUrl: SMTP_URL.value(), from: MAIL_FROM.value() })(message),
  getTransaction: (id) =>
    fetchTransaction(id, { publicKey: WOMPI_PUBLIC_KEY.value(), privateKey: WOMPI_PRIVATE_KEY.value() }),
  config: () => ({
    publicKey: WOMPI_PUBLIC_KEY.value(),
    get integritySecret() {
      return WOMPI_INTEGRITY_SECRET.value()
    },
    adminEmails: adminEmails(),
    appUrl: APP_URL.value().replace(/\/+$/, ''),
  }),
})

const family = createFamily({ db: getFirestore() })

// El correo solo cuenta si está verificado: con él se decide qué ve cada quien
const verifiedEmail = (auth) => {
  if (!auth?.token.email || !auth.token.email_verified) {
    throw new HttpsError('unauthenticated', 'Inicia sesión para continuar.')
  }
  return auth.token.email.toLowerCase()
}
// Los clientes entran solo con Google; el enlace por correo es para la familia
const withGoogle = (auth) => auth.token.firebase?.sign_in_provider === 'google.com'
const adminEmails = () => ADMIN_EMAILS.value().split(',').map((e) => e.trim().toLowerCase()).filter(Boolean)
const isAdmin = (email) => adminEmails().includes(email)

const callable = (options, handler) =>
  onCall(options, async (request) => {
    try {
      return await handler(request.data || {}, request.auth)
    } catch (e) {
      if (e instanceof HttpsError) throw e
      if (e instanceof BillingError) throw new HttpsError(e.code, e.message)
      console.error(e)
      throw new HttpsError('internal', 'Algo salió mal. Inténtalo de nuevo en unos minutos.')
    }
  })

// ---- Clientes ----
exports.getInvoice = callable({}, (data) => billing.getInvoice(data))
exports.getDocument = callable({}, (data, auth) => {
  const email = verifiedEmail(auth)
  if (!withGoogle(auth)) throw new HttpsError('permission-denied', 'Entra con Google para descargar el documento.')
  return billing.getDocument(data, email)
})
exports.createCheckout = callable({ secrets: [WOMPI_PRIVATE_KEY, WOMPI_INTEGRITY_SECRET] }, (data) =>
  billing.createCheckout(data)
)
exports.confirmPayment = callable({ secrets: [WOMPI_PRIVATE_KEY] }, (data) =>
  billing.confirmTransaction(data.transactionId)
)
exports.mySession = callable({}, async (_, auth) => {
  const email = verifiedEmail(auth)
  const admin = isAdmin(email)
  const google = withGoogle(auth)
  const [invoices, isFamily] = await Promise.all([
    google ? billing.myInvoices(email) : null,
    admin || family.has(email),
  ])
  return { email, admin, family: isFamily, google, customer: invoices !== null, invoices: invoices || [] }
})

// ---- Administración ----
const actions = {
  overview: () => billing.overview(),
  saveCustomer: billing.saveCustomer,
  createSubscription: billing.createSubscription,
  setSubscriptionActive: billing.setSubscriptionActive,
  createInvoice: billing.createInvoice,
  sendInvoice: (data) => billing.sendInvoice(data.id),
  reviewInvoice: billing.reviewInvoice,
  voidInvoice: billing.voidInvoice,
  saveIssuer: billing.saveIssuer,
  invoiceDocument: billing.invoiceDocument,
}
exports.billingAdmin = callable({ secrets: [SMTP_URL] }, ({ action, data }, auth) => {
  if (!isAdmin(verifiedEmail(auth))) throw new HttpsError('permission-denied', 'No tienes acceso a los cobros.')
  if (!Object.hasOwn(actions, action)) throw new HttpsError('invalid-argument', 'Acción desconocida.')
  return actions[action](data || {})
})

// Los administradores siempre tienen acceso; esta lista es para los demás
const familyActions = { list: family.list, add: family.add, remove: family.remove }
exports.familyAdmin = callable({}, ({ action, data }, auth) => {
  if (!isAdmin(verifiedEmail(auth))) throw new HttpsError('permission-denied', 'No puedes cambiar quién tiene acceso.')
  if (!Object.hasOwn(familyActions, action)) throw new HttpsError('invalid-argument', 'Acción desconocida.')
  return familyActions[action](data || {})
})

// ---- Avisos de Wompi y cobro mensual ----
exports.wompiEvents = onRequest(
  { secrets: [WOMPI_PRIVATE_KEY, WOMPI_EVENTS_SECRET] },
  async (req, res) => {
    if (req.method !== 'POST') return res.status(405).end()
    if (!isValidEvent(req.body, WOMPI_EVENTS_SECRET.value())) return res.status(401).end()
    try {
      await billing.handleEvent(req.body)
      res.status(200).end()
    } catch (e) {
      console.error(e) // Wompi reintenta cuando no recibe un 200
      res.status(500).end()
    }
  }
)
exports.monthlyBilling = onSchedule(
  { schedule: '0 8 * * *', timeZone: 'America/Bogota', secrets: [SMTP_URL], timeoutSeconds: 540, retryCount: 2 },
  () => billing.runMonthlyBilling()
)
