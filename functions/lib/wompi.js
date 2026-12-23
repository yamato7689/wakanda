const { createHash, timingSafeEqual } = require('node:crypto')

const sha256 = (text) => createHash('sha256').update(text).digest('hex')

const CHECKOUT_URL = 'https://checkout.wompi.co/p/'

// Las llaves de prueba (pub_test_) y las de producción usan servidores distintos
const apiUrl = (publicKey) => {
  // Solo para pruebas locales con los emuladores de Firebase
  if (process.env.FUNCTIONS_EMULATOR === 'true' && process.env.WOMPI_API_URL) {
    return process.env.WOMPI_API_URL
  }
  return publicKey.startsWith('pub_test_')
    ? 'https://sandbox.wompi.co/v1'
    : 'https://production.wompi.co/v1'
}

const integritySignature = ({ reference, amountInCents, currency }, secret) =>
  sha256(`${reference}${amountInCents}${currency}${secret}`)

const checkoutUrl = ({ publicKey, integritySecret, reference, amountInCents, redirectUrl, customer }) => {
  const currency = 'COP'
  const params = new URLSearchParams({
    'public-key': publicKey,
    currency,
    'amount-in-cents': String(amountInCents),
    reference,
    'signature:integrity': integritySignature({ reference, amountInCents, currency }, integritySecret),
    'redirect-url': redirectUrl,
    'customer-data:email': customer.email,
    'customer-data:full-name': customer.name,
  })
  return `${CHECKOUT_URL}?${params}`
}

// Wompi firma cada evento con los valores que él mismo lista en
// signature.properties + timestamp + el secreto de eventos.
const isValidEvent = (body, secret) => {
  const { properties, checksum } = body?.signature || {}
  const timestamp = body?.timestamp ?? body?.signature?.timestamp
  if (!Array.isArray(properties) || !properties.length || typeof checksum !== 'string' || !timestamp) {
    return false
  }
  const values = properties.map((path) =>
    String(path).split('.').reduce((value, key) => value?.[key], body.data)
  )
  const expected = Buffer.from(sha256(`${values.join('')}${timestamp}${secret}`))
  const received = Buffer.from(checksum.toLowerCase())
  return expected.length === received.length && timingSafeEqual(expected, received)
}

const fetchTransaction = async (id, { publicKey, privateKey }) => {
  const res = await fetch(`${apiUrl(publicKey)}/transactions/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${privateKey}` },
    signal: AbortSignal.timeout(10000),
  })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Wompi respondió ${res.status} al consultar la transacción`)
  return (await res.json()).data
}

module.exports = { checkoutUrl, integritySignature, isValidEvent, fetchTransaction }
