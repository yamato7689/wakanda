const test = require('node:test')
const assert = require('node:assert/strict')
const { pesosInWords } = require('../lib/words')
const { invoiceDocument, documentFilename } = require('../lib/document')

test('escribe el valor en letras', () => {
  const cases = {
    1: 'un peso',
    21: 'veintiún pesos',
    100: 'cien pesos',
    1000: 'mil pesos',
    31001: 'treinta y un mil un pesos',
    80000: 'ochenta mil pesos',
    101500: 'ciento un mil quinientos pesos',
    1000000: 'un millón de pesos',
    1250000: 'un millón doscientos cincuenta mil pesos',
    21000000: 'veintiún millones de pesos',
    123456789: 'ciento veintitrés millones cuatrocientos cincuenta y seis mil setecientos ochenta y nueve pesos',
  }
  for (const [pesos, words] of Object.entries(cases)) assert.equal(pesosInWords(Number(pesos)), words)
})

test('el nombre del archivo no lleva caracteres prohibidos', () => {
  assert.equal(documentFilename({ number: 7, customer: { name: 'A/B: "Café"' } }), 'Cuenta de cobro 0007 - A B Café.pdf')
})

test('un cobro normal cabe en una hoja, pendiente o pagado', async () => {
  const invoice = {
    concept: 'Uso mensual de la app', detail: 'Soporte\nAlojamiento\nCopias', amountInCents: 125000000,
    dueDate: '2027-01-03', createdAt: '2026-12-29T13:00:00Z', status: 'pending',
  }
  const data = {
    number: 1,
    issuer: { name: 'Quien Cobra', document: 'C.C. 1.234', address: 'Calle 1', city: 'Cali', phone: '300', email: 'a@x.co', notInvoicer: true },
    customer: { name: 'Cali Café', email: 'b@x.co' },
    payUrl: 'https://x.co/pagar/abc',
  }
  const pages = async (extra) => {
    const pdf = await invoiceDocument({ ...data, invoice: { ...invoice, ...extra } })
    return pdf.toString('latin1').match(/\/Type \/Page\b(?!s)/g).length
  }
  assert.equal(await pages({}), 1)
  assert.equal(await pages({ status: 'paid', paidAt: '2027-01-02T15:00:00Z' }), 1)
  assert.equal(await pages({ items: [{ concept: 'Google Cloud', amountInCents: 3540000 }, { concept: 'Dominio', amountInCents: 500000 }] }), 1)
  assert.equal(await pages({ detail: 'línea\n'.repeat(30) }), 2)
})
