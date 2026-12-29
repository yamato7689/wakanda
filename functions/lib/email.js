const nodemailer = require('nodemailer')

const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

const formatMoney = (cents) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(cents / 100)

const formatDate = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('es-CO', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  })

const invoiceEmail = (invoice, appUrl) => {
  const link = `${appUrl}/pagar/${invoice.payToken}`
  const amount = formatMoney(invoice.amountInCents)
  const due = formatDate(invoice.dueDate)
  return {
    to: invoice.customerEmail,
    subject: `Tienes un pago pendiente: ${invoice.concept}`.replace(/[\r\n]+/g, ' '),
    text: `Hola, ${invoice.customerName}:

Tienes un pago pendiente.

Concepto: ${invoice.concept}
Valor: ${amount}
Fecha límite: ${due}

Paga aquí: ${link}

También puedes ver todos tus pagos en ${appUrl}/mis-pagos entrando con tu cuenta de Google autorizada.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;color:#1f2937">
<p>Hola, ${escapeHtml(invoice.customerName)}:</p>
<p>Tienes un pago pendiente.</p>
<p><strong>${escapeHtml(invoice.concept)}</strong><br>Valor: <strong>${escapeHtml(amount)}</strong><br>Fecha límite: ${escapeHtml(due)}</p>
<p style="margin:28px 0"><a href="${link}" style="background:#0b0d11;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none">Pagar ahora</a></p>
<p style="font-size:13px;color:#6b7280">También puedes ver todos tus pagos en <a href="${appUrl}/mis-pagos">${appUrl}/mis-pagos</a> entrando con tu cuenta de Google autorizada.</p>
</div>`,
  }
}

const createMailer = ({ smtpUrl, from }) => {
  const transport = nodemailer.createTransport(smtpUrl)
  return (message) => transport.sendMail({ from, ...message })
}

module.exports = { invoiceEmail, createMailer }
