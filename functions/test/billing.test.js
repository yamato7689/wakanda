// Necesita el emulador de Firestore: ver docs/cobros.md
const test = require('node:test')
const assert = require('node:assert/strict')
const { createBilling } = require('../lib/billing')

const enabled = Boolean(process.env.FIRESTORE_EMULATOR_HOST)

const setup = async () => {
  const { initializeApp } = require('firebase-admin/app')
  const { getFirestore } = require('firebase-admin/firestore')
  const db = getFirestore(initializeApp({ projectId: `demo-${Date.now()}-${Math.floor(Math.random() * 1e6)}` }, String(Math.random())))
  const world = { mails: [], txs: {}, clock: new Date('2026-12-23T15:00:00Z'), mailDown: false }
  const billing = createBilling({
    db,
    now: () => world.clock,
    log: { error() {} },
    sendMail: async (m) => {
      if (world.mailDown) throw new Error('smtp')
      world.mails.push(m)
    },
    getTransaction: async (id) => world.txs[id] || null,
    config: () => ({ publicKey: 'pub_test_x', integritySecret: 's', appUrl: 'https://x.co' }),
  })
  const { id: customerId } = await billing.saveCustomer({ name: 'Cali Café', email: 'Pagos@CaliCafe.co' })
  const invoices = async () => (await billing.overview()).invoices
  const charge = async () => {
    await billing.createInvoice({ customerId, concept: 'App', amountInCents: 5000000, dueDate: '2026-12-30' })
    return (await invoices())[0]
  }
  const checkout = async (invoice) =>
    new URL((await billing.createCheckout({ token: invoice.payToken })).url).searchParams.get('reference')
  const tx = (id, reference, status, amount = 5000000) => {
    world.txs[id] = { id, reference, status, amount_in_cents: amount, currency: 'COP' }
    return billing.handleEvent({ event: 'transaction.updated', data: { transaction: { id } } })
  }
  return { world, billing, customerId, invoices, charge, checkout, tx }
}
const it = (name, fn) => test(name, { skip: !enabled && 'sin emulador de Firestore' }, async () => fn(await setup()))

it('envía el link por correo y el cliente ve su cobro', async ({ world, billing, charge }) => {
  const invoice = await charge()
  assert.equal(world.mails[0].to, 'pagos@calicafe.co')
  assert.match(world.mails[0].text, new RegExp(`https://x.co/pagar/${invoice.payToken}`))
  assert.equal((await billing.myInvoices('PAGOS@calicafe.co')).length, 1)
  assert.equal(await billing.myInvoices('otro@x.co'), null)
})

it('solo las cuentas autorizadas ven los cobros del cliente', async ({ billing, customerId, charge }) => {
  await charge()
  const save = (accessEmails) =>
    billing.saveCustomer({ id: customerId, name: 'Cali Café', email: 'pagos@calicafe.co', accessEmails })

  await save([' Dueno@Gmail.com', 'dueno@gmail.com', 'conta@gmail.com'])
  assert.deepEqual((await billing.overview()).customers[0].accessEmails, ['dueno@gmail.com', 'conta@gmail.com'])
  assert.equal((await billing.myInvoices('dueno@gmail.com')).length, 1)
  assert.equal((await billing.myInvoices('conta@gmail.com')).length, 1)
  assert.equal(await billing.myInvoices('pagos@calicafe.co'), null)

  await save([])
  assert.equal(await billing.myInvoices('dueno@gmail.com'), null)
  await assert.rejects(save(['sin-arroba']), /correo no es válido/)
})

it('marca el cobro pagado una sola vez aunque el aviso se repita o llegue tarde', async ({ invoices, charge, checkout, tx, billing }) => {
  const invoice = await charge()
  const ref = await checkout(invoice)
  await tx('t1', ref, 'APPROVED')
  await tx('t1', ref, 'APPROVED')
  await tx('t1', ref, 'PENDING')
  assert.equal((await invoices())[0].status, 'paid')
  await assert.rejects(checkout(invoice), /ya está pagado/)
  await tx('t1', ref, 'VOIDED')
  assert.equal((await invoices())[0].status, 'pending')
  assert.equal((await billing.overview()).paymentsToReview.length, 0)
})

it('un pago rechazado permite otro intento con otra referencia', async ({ invoices, charge, checkout, tx }) => {
  const invoice = await charge()
  const first = await checkout(invoice)
  await tx('t1', first, 'DECLINED')
  const second = await checkout(invoice)
  assert.notEqual(first, second)
  await tx('t2', second, 'APPROVED')
  assert.equal((await invoices())[0].status, 'paid')
})

it('no deja pagar de nuevo mientras el banco confirma', async ({ charge, checkout, tx }) => {
  const invoice = await charge()
  await tx('t1', await checkout(invoice), 'PENDING')
  await assert.rejects(checkout(invoice), /procesando/)
})

it('señala pagos dobles y valores que no coinciden', async ({ billing, invoices, charge, checkout, tx }) => {
  const invoice = await charge()
  const [a, b, c] = [await checkout(invoice), await checkout(invoice), await checkout(invoice)]
  await tx('t0', c, 'APPROVED', 100)
  assert.equal((await invoices())[0].status, 'pending')
  await tx('t1', a, 'APPROVED')
  await tx('t2', b, 'APPROVED')
  assert.equal((await billing.overview()).paymentsToReview.length, 2)
})

it('ignora pagos de Wompi ajenos a la plataforma', async ({ tx, billing }) => {
  await tx('t1', 'otra-tienda', 'APPROVED')
  await assert.rejects(billing.confirmTransaction('t1'), /No encontramos/)
})

it('cobra cada mes una sola vez y reintenta los correos fallidos', async ({ world, billing, customerId, invoices }) => {
  await billing.createSubscription({ customerId, concept: 'App', amountInCents: 5000000, firstBillingDate: '2026-12-31' })
  await billing.runMonthlyBilling()
  assert.equal((await invoices()).length, 0)
  world.clock = new Date('2026-12-31T13:00:00Z')
  world.mailDown = true
  await billing.runMonthlyBilling()
  assert.equal((await invoices())[0].emailedAt, null)
  world.mailDown = false
  await billing.runMonthlyBilling()
  await billing.runMonthlyBilling()
  assert.equal((await invoices()).length, 1)
  assert.equal(world.mails.length, 1)
  assert.equal((await billing.overview()).subscriptions[0].nextBillingDate, '2027-01-31')
})

it('al reactivar una suscripción no cobra los meses pausados', async ({ world, billing, customerId, invoices }) => {
  const { id } = await billing.createSubscription({ customerId, concept: 'App', amountInCents: 5000000, firstBillingDate: '2026-12-31' })
  await billing.setSubscriptionActive({ id, active: false })
  world.clock = new Date('2027-04-10T13:00:00Z')
  await billing.runMonthlyBilling()
  await billing.setSubscriptionActive({ id, active: true })
  await billing.runMonthlyBilling()
  assert.equal((await invoices()).length, 0)
  assert.equal((await billing.overview()).subscriptions[0].nextBillingDate, '2027-04-30')
})

it('valida los datos', async ({ billing, customerId }) => {
  const base = { customerId, concept: 'App', amountInCents: 5000000, dueDate: '2026-12-30' }
  await assert.rejects(billing.createInvoice({ ...base, amountInCents: -100 }), /pesos/)
  await assert.rejects(billing.createInvoice({ ...base, dueDate: '2020-01-01' }), /futura/)
  await assert.rejects(billing.createInvoice({ ...base, customerId: 'nadie' }), /no existe/)
  await assert.rejects(billing.saveCustomer({ name: 'X', email: 'pagos@calicafe.co' }), /Ya hay/)
})

it('el panel recibe la dirección para clientes', async ({ billing }) => {
  assert.equal((await billing.overview()).appUrl, 'https://x.co')
})
