const money = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
})

export const formatMoney = (cents) => money.format(cents / 100)

// Las fechas de cobro vienen como 'AAAA-MM-DD', sin hora
export const formatDate = (date) =>
  new Date(`${date.slice(0, 10)}T00:00:00Z`).toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })

export const formatLongDate = (date) =>
  new Date(`${date.slice(0, 10)}T00:00:00Z`).toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

export const formatMoment = (iso) =>
  new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })

export const formatLongMoment = (iso) =>
  new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })

export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date())

export const addDays = (date, days) =>
  new Date(Date.parse(date) + days * 86400000).toISOString().slice(0, 10)

export const isLate = (dueDate) => dueDate < today()

// Cuánto falta para la fecha límite, en palabras
export const dueIn = (dueDate, now = today()) => {
  const days = Math.round((Date.parse(dueDate) - Date.parse(now)) / 86400000)
  if (days === 0) return 'Vence hoy'
  if (days === 1) return 'Vence mañana'
  if (days === -1) return 'Venció ayer'
  return days > 0 ? `Vence en ${days} días` : `Venció hace ${-days} días`
}
