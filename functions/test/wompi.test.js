const test = require('node:test')
const assert = require('node:assert/strict')
const { createHash } = require('node:crypto')
const { integritySignature, isValidEvent, checkoutUrl } = require('../lib/wompi')
const { nextMonth, today } = require('../lib/dates')

test('la firma de integridad coincide con el ejemplo de la documentación de Wompi', () => {
  assert.equal(
    integritySignature(
      { reference: 'sk8-438k4-xmxm392-sn2m', amountInCents: 2490000, currency: 'COP' },
      'prod_integrity_Z5mMke9x0k8gpErbDqwrJXMqsI6SFli6'
    ),
    '37c8407747e595535433ef8f6a811d853cd943046624a0ec04662b17bbf33bf5'
  )
})

test('solo acepta eventos firmados con el secreto', () => {
  const data = { transaction: { id: 'tx1', status: 'APPROVED', amount_in_cents: 100 } }
  const checksum = createHash('sha256').update('tx1APPROVED1001530291411secreto').digest('hex')
  const event = {
    data,
    timestamp: 1530291411,
    signature: { properties: ['transaction.id', 'transaction.status', 'transaction.amount_in_cents'], checksum },
  }
  assert.equal(isValidEvent(event, 'secreto'), true)
  assert.equal(isValidEvent({ ...event, signature: { ...event.signature, checksum: checksum.toUpperCase() } }, 'secreto'), true)
  assert.equal(isValidEvent(event, 'otro'), false)
  assert.equal(isValidEvent({ ...event, data: { transaction: { ...data.transaction, status: 'DECLINED' } } }, 'secreto'), false)
  assert.equal(isValidEvent({}, 'secreto'), false)
  assert.equal(isValidEvent(undefined, 'secreto'), false)
})

test('arma el link de Wompi con los parámetros esperados', () => {
  const url = new URL(
    checkoutUrl({
      publicKey: 'pub_test_x', integritySecret: 's', reference: 'WK-1', amountInCents: 5000000,
      redirectUrl: 'https://x.co/pago/resultado', customer: { email: 'a@b.co', name: 'Ana' },
    })
  )
  assert.equal(url.origin + url.pathname, 'https://checkout.wompi.co/p/')
  assert.equal(url.searchParams.get('amount-in-cents'), '5000000')
  assert.ok(url.searchParams.get('signature:integrity'))
})

test('fechas de cobro', () => {
  assert.equal(nextMonth('2027-01-31', 31), '2027-02-28')
  assert.equal(nextMonth('2027-02-28', 31), '2027-03-31')
  assert.equal(nextMonth('2026-12-05', 5), '2027-01-05')
  assert.equal(today(new Date('2027-01-01T03:00:00Z')), '2026-12-31')
})
