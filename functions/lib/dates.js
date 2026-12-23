// Fechas como texto 'AAAA-MM-DD' en hora de Colombia, para que un cobro
// del día 5 nunca se corra por la zona horaria del servidor.
const today = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(now)

const isDate = (value) =>
  typeof value === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value)) &&
  new Date(value).toISOString().startsWith(value)

const addDays = (date, days) => {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

// Mes siguiente conservando el día de cobro; un cobro del 31 cae el último
// día en los meses más cortos.
const nextMonth = (date, billingDay) => {
  const [y, m] = date.split('-').map(Number)
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate()
  return new Date(Date.UTC(y, m, Math.min(billingDay, lastDay))).toISOString().slice(0, 10)
}

module.exports = { today, isDate, addDays, nextMonth }
