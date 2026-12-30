const path = require('node:path')
const PDFDocument = require('pdfkit')
const { formatMoney, formatDate } = require('./email')
const { today } = require('./dates')
const { pesosInWords } = require('./words')
const { invoiceLines } = require('./lines')

// Los colores del icono, los mismos de las páginas de clientes (src/index.css)
const INK = '#0B0D11'
const MIST = '#E6EAF2'
const BLUE = '#4D8BFF'
const DOT = '#D4DAE6'
const TEXT = '#3E4656'
const MUTED = '#565F71'

const FONTS = path.join(__dirname, '../assets/fonts')

// Hoja tamaño carta, en puntos
const MARGIN = 56
const WIDTH = 612 - MARGIN * 2
const BOTTOM = 792 - 40

// El icono de public/favicon.svg
const drawMark = (doc, x, y, size) => {
  doc.save().translate(x, y).scale(size / 128)
  doc.roundedRect(0, 0, 128, 128, 28).fill(INK)
  doc.translate(-6, -7)
  doc.path('M76 22V80Q76 100 58 100Q40 100 40 82').lineWidth(16).stroke(MIST)
  doc.circle(100, 98, 9).fill(BLUE)
  doc.roundedRect(38, 112, 40, 8, 3).fill(BLUE)
  doc.restore()
}

// La barra y el punto de la página de pago: la barra llega al punto al pagar
const drawTrack = (doc, y, paid) => {
  const bar = WIDTH - 18
  doc.roundedRect(MARGIN, y, bar, 5, 2).fill(MIST)
  doc.roundedRect(MARGIN, y, paid ? bar : 48, 5, 2).fill(BLUE)
  doc.circle(MARGIN + WIDTH - 5, y + 2.5, 5).fill(paid ? BLUE : DOT)
}

const documentNumber = (number) => String(number).padStart(4, '0')

const documentFilename = ({ number, customer }) =>
  `Cuenta de cobro ${documentNumber(number)} - ${customer.name}`
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim() + '.pdf'

/**
 * Cuenta de cobro en PDF. No es una factura: no pasa por la DIAN. La declaración
 * de no estar obligado a facturar solo sale si quien cobra la marcó en sus datos.
 */
const invoiceDocument = ({ number, issuer, customer, invoice, payUrl }) => {
  const paid = invoice.status === 'paid'
  const amount = formatMoney(invoice.amountInCents)
  const [fixed, ...items] = invoiceLines(invoice)
  const issued = formatDate(today(new Date(invoice.issuedAt || invoice.createdAt)))

  const doc = new PDFDocument({
    size: 'LETTER',
    margins: { top: MARGIN, left: MARGIN, right: MARGIN, bottom: 0 },
    lang: 'es-CO',
    info: { Title: `Cuenta de cobro ${documentNumber(number)}`, Author: issuer.name, Subject: invoice.concept },
  })
  for (const weight of ['Regular', 'Medium', 'SemiBold']) {
    doc.registerFont(weight, path.join(FONTS, `SchibstedGrotesk-${weight}.ttf`))
  }

  // Escribe un texto y devuelve dónde termina
  const write = (value, x, y, { font = 'Regular', size = 10, color = TEXT, width = WIDTH, ...options } = {}) => {
    doc.font(font).fontSize(size).fillColor(color).text(value, x, y, { width, lineGap: 2.5, ...options })
    return doc.y
  }
  // Pasa a otra hoja si lo que sigue no cabe
  const fit = (y, height) => {
    if (y + height <= BOTTOM) return y
    doc.addPage()
    return MARGIN
  }
  const height = (value, { font = 'Regular', size = 10, width = WIDTH } = {}) =>
    doc.font(font).fontSize(size).heightOfString(value, { width, lineGap: 2.5 })

  // Encabezado
  drawMark(doc, MARGIN, MARGIN, 40)
  write('Cuenta de cobro', MARGIN + 54, MARGIN + 3, { font: 'SemiBold', size: 14, color: INK, width: 250 })
  write(`N.º ${documentNumber(number)}`, MARGIN + 54, MARGIN + 23, { color: MUTED, width: 250 })
  write('Fecha', MARGIN + 320, MARGIN + 5, { size: 9, color: MUTED, width: WIDTH - 320, align: 'right' })
  write(issued, MARGIN + 320, MARGIN + 22, { font: 'Medium', color: INK, width: WIDTH - 320, align: 'right' })

  // El valor manda, como en la página de pago
  let y = write(invoice.concept, MARGIN, 124, { size: 14, color: INK })
  const size = Math.min(52, 900 / amount.length)
  y = write(amount, MARGIN - 2, y + 2, { font: 'Medium', size, color: INK, characterSpacing: -size * 0.03 }) + 10
  drawTrack(doc, y, paid)
  y += 18
  if (paid) {
    write('Pagada', MARGIN, y, { font: 'SemiBold', color: INK, size: 11, continued: true })
    doc.font('Regular').fillColor(TEXT).text(` el ${formatDate(today(new Date(invoice.paidAt)))}`)
  } else {
    write('Fecha límite de pago: ', MARGIN, y, { size: 11, continued: true })
    doc.font('SemiBold').fillColor(INK).text(formatDate(invoice.dueDate))
    // Botón que abre la página de pago desde el PDF
    const button = { x: MARGIN + WIDTH - 118, y: y + 2, width: 118, height: 30 }
    doc.roundedRect(button.x, button.y, button.width, button.height, 6).fill(INK)
    write('Pagar en línea', button.x, button.y + 8.5, { font: 'SemiBold', color: '#FFFFFF', width: 118, align: 'center' })
    doc.link(button.x, button.y, button.width, button.height, payUrl)
  }
  y += 46

  // Quién cobra y a quién
  const half = WIDTH / 2 - 14
  const party = (label, { name, lines }, x) => {
    let end = write(label, x, y, { size: 9, color: MUTED, width: half })
    end = write(name, x, end + 4, { font: 'SemiBold', size: 11, color: INK, width: half })
    for (const line of lines.filter(Boolean)) end = write(line, x, end + 1, { width: half })
    return end
  }
  y = Math.max(
    party('Cobra', { name: issuer.name, lines: [issuer.document, issuer.address, issuer.city, issuer.phone, issuer.email] }, MARGIN),
    party('Cobro a', { name: customer.name, lines: [customer.document, customer.address, customer.email] }, MARGIN + WIDTH / 2 + 14)
  ) + 26

  // Detalle de lo que se cobra
  const rule = (at, color = DOT) => doc.moveTo(MARGIN, at).lineTo(MARGIN + WIDTH, at).lineWidth(0.75).stroke(color)
  const conceptWidth = WIDTH - 150
  const money = (value, at, options) =>
    write(value, MARGIN + WIDTH - 140, at, { width: 140, align: 'right', color: INK, ...options })
  write('Detalle', MARGIN, y, { size: 9, color: MUTED })
  money('Valor', y, { size: 9, color: MUTED })
  y += 18
  rule(y)
  y += 12
  money(formatMoney(fixed.amountInCents), y, { size: 11 })
  y = write(invoice.concept, MARGIN, y, { font: 'Medium', size: 11, color: INK, width: conceptWidth })
  for (const line of (invoice.detail || '').split('\n').filter(Boolean)) {
    y = fit(y + 3, height(line, { width: conceptWidth }))
    y = write(line, MARGIN, y, { width: conceptWidth })
  }
  for (const item of items) {
    const style = { font: 'Medium', size: 11, width: conceptWidth }
    y = fit(y + 9, height(item.concept, style))
    money(formatMoney(item.amountInCents), y, { size: 11 })
    y = write(item.concept, MARGIN, y, { ...style, color: INK })
  }
  y = fit(y + 12, 40)
  rule(y)
  y += 12
  write('Total', MARGIN, y, { font: 'SemiBold', size: 12, color: INK, width: conceptWidth })
  money(amount, y, { font: 'SemiBold', size: 12 })
  y += 32

  // La fórmula de siempre: quién debe, a quién y cuánto en letras
  const withId = ({ name, document }) => (document ? `${name} (${document})` : name)
  const words = pesosInWords(invoice.amountInCents / 100)
  const statement = `${withId(customer)} ${paid ? 'pagó' : 'debe'} a ${withId(issuer)} la suma de ${
    words ? `${words} m/cte (${amount})` : amount
  } por concepto de: ${invoice.concept}${items.length ? ', con los consumos detallados arriba' : ''}.`
  y = fit(y, height(statement))
  y = write(statement, MARGIN, y) + 18

  // Espacio para firmar a mano si el cliente lo pide. Se angosta un poco antes
  // que pasar a otra hoja.
  const signWidth = 200
  y = fit(Math.max(y + 10, Math.min(y + 28, BOTTOM - 36)), 36)
  const signTop = y
  doc.moveTo(MARGIN, y).lineTo(MARGIN + signWidth, y).lineWidth(0.75).stroke(MUTED)
  y = write(issuer.name, MARGIN, y + 6, { font: 'Medium', color: INK })
  y = write(issuer.document, MARGIN, y, { size: 9, color: MUTED }) + 12

  // Al pie: lo que declara quien cobra
  const foot = [
    issuer.notInvoicer &&
      'Declaro que soy persona natural, que no soy responsable del impuesto sobre las ventas (IVA) y que no estoy obligado a expedir factura de venta. Este documento no es una factura electrónica.',
    issuer.note,
  ].filter(Boolean).join('\n')
  if (foot) {
    const footHeight = height(foot, { size: 9 })
    // Si debajo de la firma no cabe, va a su lado
    const side = { size: 8, width: WIDTH - signWidth - 28 }
    if (y + footHeight + 12 > BOTTOM && signTop + height(foot, side) <= 792 - 24) {
      write(foot, MARGIN + signWidth + 28, signTop, { ...side, color: MUTED })
    } else {
      y = fit(y, footHeight + 12)
      y = Math.max(y, BOTTOM - footHeight - 12)
      rule(y, MIST)
      write(foot, MARGIN, y + 12, { size: 9, color: MUTED })
    }
  }

  return new Promise((resolve, reject) => {
    const chunks = []
    doc.on('data', (chunk) => chunks.push(chunk))
    doc.on('end', () => resolve(Buffer.concat(chunks)))
    doc.on('error', reject)
    doc.end()
  })
}

module.exports = { invoiceDocument, documentFilename }
