// Lo que se cobra, línea por línea: el valor fijo y después los consumos. El
// fijo es lo que queda del total, así que sirve para los cobros sin consumos.
const invoiceLines = ({ concept, amountInCents, items = [] }) => [
  { concept, amountInCents: amountInCents - items.reduce((sum, item) => sum + item.amountInCents, 0) },
  ...items,
]

module.exports = { invoiceLines }
