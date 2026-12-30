const test = require('node:test')
const assert = require('node:assert/strict')
const nodemailer = require('nodemailer')
const { invoiceEmail, sender } = require('../lib/email')

const invoice = {
  customerName: 'Café <b>Cali</b>',
  customerEmail: 'pagos@calicafe.co',
  concept: 'Uso mensual & soporte',
  amountInCents: 8000000,
  dueDate: '2027-01-03',
  payToken: 'abc123',
}

test('todos los vínculos usan la dirección configurada', () => {
  const { html, text } = invoiceEmail(invoice, 'https://x.co')
  const links = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1])
  assert.deepEqual(links, ['https://x.co/pagar/abc123', 'https://x.co/mis-pagos'])
  assert.match(text, /https:\/\/x\.co\/pagar\/abc123/)
})

test('detalla los consumos solo cuando los hay', () => {
  const { html, text } = invoiceEmail({ ...invoice, items: [{ concept: 'Google <Cloud>', amountInCents: 3000000 }] }, 'https://x.co')
  assert.match(text, /- Uso mensual & soporte: \$\s50\.000\n- Google <Cloud>: \$\s30\.000/)
  assert.ok(html.includes('Google &#60;Cloud&#62;'))
  assert.ok(!invoiceEmail(invoice, 'https://x.co').text.includes('\n- '))
})

test('escapa los datos del cliente', () => {
  const { html } = invoiceEmail(invoice, 'https://x.co')
  assert.ok(!html.includes('<b>Cali</b>'))
  assert.ok(html.includes('Uso mensual &#38; soporte'))
})

test('el logo viaja dentro del correo', async () => {
  const message = invoiceEmail(invoice, 'https://x.co')
  const transport = nodemailer.createTransport({ streamTransport: true, buffer: true })
  const raw = (await transport.sendMail({ from: sender('a@b.co'), ...message })).message.toString()
  assert.match(raw, /From: Pagos a Jonnathan <a@b\.co>/)
  assert.match(raw, /Content-Type: image\/png/)
  assert.match(raw, new RegExp(`Content-Id: <${message.html.match(/src="cid:([^"]+)"/)[1]}>`, 'i'))
})

test('respeta el nombre del remitente si ya viene en MAIL_FROM', () => {
  assert.equal(sender('Otro <a@b.co>'), 'Otro <a@b.co>')
})
