const path = require('node:path')
const nodemailer = require('nodemailer')
const { invoiceLines } = require('./lines')

const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

const formatMoney = (cents) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(cents / 100)

const formatDate = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('es-CO', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  })

const SENDER = 'Pagos a Jonnathan'

// Va adjunto y no enlazado: así se ve aunque el cliente de correo bloquee las
// imágenes externas. Es PNG porque Gmail y Outlook no muestran SVG.
const LOGO = {
  filename: 'logo.png',
  path: path.join(__dirname, '../assets/logo.png'),
  cid: 'logo@pagos',
  contentDisposition: 'inline',
}

// Los colores del icono, los mismos de las páginas de clientes (src/index.css)
const INK = '#0B0D11'
const MIST = '#E6EAF2'
const FOG = '#F4F6FA'
const BLUE = '#4D8BFF'
const DOT = '#D4DAE6'
const MUTED = '#565F71'
const FONT = "font-family:'Schibsted Grotesk','Helvetica Neue',Helvetica,Arial,sans-serif"

const table = (attrs, content) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" ${attrs}>${content}</table>`

const bar = (color, width) =>
  `<td ${width} height="6" bgcolor="${color}" style="height:6px;border-radius:2px;font-size:0;line-height:0">&nbsp;</td>`

// La barra y el punto del icono, como en la página de pago (components/track.js)
const TRACK = table('width="100%"', `<tr>
<td>${table('width="100%"', `<tr>${bar(BLUE, 'width="56"')}${bar(MIST, '')}</tr>`)}</td>
<td width="20" align="right">${table('align="right"', `<tr><td width="12" height="12" bgcolor="${DOT}" style="width:12px;height:12px;border-radius:6px;font-size:0;line-height:0">&nbsp;</td></tr>`)}</td>
</tr>`)

// Qué suma el valor. Solo sale si el cobro lleva consumos además del fijo.
const breakdown = (lines) =>
  table('width="100%" style="margin:0 0 28px"', lines.map(({ concept, amount }) => `<tr>
<td style="padding:10px 12px 10px 0;border-top:1px solid ${MIST};${FONT};font-size:15px;line-height:22px;color:${INK};word-break:break-word">${escapeHtml(concept)}</td>
<td align="right" valign="top" style="padding:10px 0;border-top:1px solid ${MIST};${FONT};font-size:15px;line-height:22px;color:${INK};white-space:nowrap">${escapeHtml(amount)}</td>
</tr>`).join(''))

// Tablas y estilos en línea: es lo único que respetan todos los clientes de correo
const invoiceHtml = ({ name, concept, amount, lines, due, link, portal }) => `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${SENDER}</title>
</head>
<body style="margin:0;padding:0;background:${FOG}">
<div style="display:none;max-height:0;overflow:hidden">${amount}, con fecha límite el ${due}.</div>
${table(`width="100%" bgcolor="${FOG}"`, `<tr><td align="center" style="padding:32px 12px">
${table('width="100%" style="max-width:520px"', `
<tr><td bgcolor="${INK}" style="padding:20px 28px 20px 17px;border-radius:12px 12px 0 0">
${table('', `<tr>
<td><img src="cid:${LOGO.cid}" width="56" height="56" alt="" style="display:block;border:0"></td>
<td style="padding-left:10px;${FONT};font-size:17px;font-weight:600;color:${MIST}">${SENDER}</td>
</tr>`)}
</td></tr>
<tr><td bgcolor="#FFFFFF" style="padding:32px 28px;border-radius:0 0 12px 12px;${FONT};font-size:16px;line-height:24px;color:${INK}">
<p style="margin:0 0 24px">Hola, ${name}:<br>Tienes un pago pendiente.</p>
<p style="margin:0;font-size:18px;line-height:26px;word-break:break-word">${concept}</p>
<p style="margin:4px 0 20px;font-size:${amount.length > 11 ? 34 : 46}px;line-height:54px;font-weight:500;letter-spacing:-1px;white-space:nowrap">${amount}</p>
${TRACK}
<p style="margin:14px 0 28px;color:${MUTED}">Fecha límite: <strong style="font-weight:600;color:${INK}">${due}</strong></p>
${lines.length ? breakdown(lines) : ''}
${table('width="100%"', `<tr><td align="center" bgcolor="${INK}" style="border-radius:8px"><a href="${link}" style="display:block;padding:15px 24px;${FONT};font-size:16px;line-height:24px;font-weight:600;color:#FFFFFF;text-decoration:none">Pagar ${amount}</a></td></tr>`)}
<p style="margin:16px 0 0;font-size:14px;line-height:21px;color:${MUTED}">El pago se hace en Wompi, la pasarela de pagos de Bancolombia.</p>
</td></tr>
<tr><td style="padding:24px 28px 0;${FONT};font-size:14px;line-height:21px;color:${MUTED}">
<p style="margin:0 0 8px">¿Tienes dudas con este cobro? Responde a este correo.</p>
<p style="margin:0"><a href="${portal}" style="color:${INK};text-decoration:underline">Ver todos mis pagos</a> con tu cuenta de Google autorizada.</p>
</td></tr>`)}
</td></tr>`)}
</body>
</html>`

const invoiceEmail = (invoice, appUrl) => {
  const link = `${appUrl}/pagar/${invoice.payToken}`
  const portal = `${appUrl}/mis-pagos`
  const amount = formatMoney(invoice.amountInCents)
  const due = formatDate(invoice.dueDate)
  const lines = invoice.items?.length
    ? invoiceLines(invoice).map((line) => ({ concept: line.concept, amount: formatMoney(line.amountInCents) }))
    : []
  return {
    to: invoice.customerEmail,
    subject: `Tienes un pago pendiente: ${invoice.concept}`.replace(/[\r\n]+/g, ' '),
    text: `Hola, ${invoice.customerName}:

Tienes un pago pendiente.

Concepto: ${invoice.concept}
Valor: ${amount}${lines.map((line) => `\n- ${line.concept}: ${line.amount}`).join('')}
Fecha límite: ${due}

Paga aquí: ${link}
El pago se hace en Wompi, la pasarela de pagos de Bancolombia.

¿Tienes dudas con este cobro? Responde a este correo.
Ver todos mis pagos con tu cuenta de Google autorizada: ${portal}`,
    html: invoiceHtml({
      name: escapeHtml(invoice.customerName),
      concept: escapeHtml(invoice.concept),
      amount: escapeHtml(amount),
      lines,
      due: escapeHtml(due),
      link: escapeHtml(link),
      portal: escapeHtml(portal),
    }),
    attachments: [LOGO],
  }
}

// Aviso para quien administra: sin su aprobación, estos cobros no salen
const reviewEmail = (drafts, to, appUrl) => {
  const one = drafts.length === 1
  const title = one ? 'Tienes un cobro por revisar' : `Tienes ${drafts.length} cobros por revisar`
  const link = `${appUrl}/cobros`
  const rows = drafts.map((d) => `${d.customerName}: ${d.concept}`)
  const why = `Agrega los consumos del mes y ${one ? 'apruébalo' : 'apruébalos'}. Hasta entonces, el cliente no recibe nada.`
  return {
    to,
    subject: title,
    text: `${title}\n\n${rows.map((row) => `- ${row}`).join('\n')}\n\n${why}\n${link}`,
    html: `<div style="${FONT};font-size:16px;line-height:24px;color:${INK}">
<p style="font-size:20px;line-height:28px;font-weight:600">${title}</p>
<ul>${rows.map((row) => `<li>${escapeHtml(row)}</li>`).join('')}</ul>
<p>${why}</p>
<p><a href="${escapeHtml(link)}" style="color:${INK};font-weight:600">Revisar en Cobros</a></p>
</div>`,
  }
}

// Si MAIL_FROM trae solo la dirección, el cliente vería un correo sin nombre
const sender = (from) => (from.includes('<') ? from : { name: SENDER, address: from.trim() })

const createMailer = ({ smtpUrl, from }) => {
  const transport = nodemailer.createTransport(smtpUrl)
  return (message) => transport.sendMail({ from: sender(from), ...message })
}

module.exports = { invoiceEmail, reviewEmail, sender, createMailer, formatMoney, formatDate }
