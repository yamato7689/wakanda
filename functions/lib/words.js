// Valores en letras, como se acostumbra en una cuenta de cobro:
// 1250000 → «un millón doscientos cincuenta mil pesos»
const SMALL = [
  '', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece',
  'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiún', 'veintidós',
  'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve',
]
const TENS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa']
const HUNDREDS = [
  '', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos',
  'ochocientos', 'novecientos',
]

const join = (...parts) => parts.filter(Boolean).join(' ')

const upTo999 = (n) => {
  if (n === 100) return 'cien'
  const rest = n % 100
  const tens = rest < 30 ? SMALL[rest] : [TENS[Math.floor(rest / 10)], SMALL[rest % 10]].filter(Boolean).join(' y ')
  return join(HUNDREDS[Math.floor(n / 100)], tens)
}
const upTo999999 = (n) => {
  const thousands = Math.floor(n / 1000)
  return join(thousands > 1 && upTo999(thousands), thousands > 0 && 'mil', upTo999(n % 1000))
}

const pesosInWords = (pesos) => {
  const millions = Math.floor(pesos / 1e6)
  // Más de un billón no cabe en este formato; queda el valor en cifras
  if (!Number.isSafeInteger(pesos) || pesos <= 0 || millions >= 1e6) return null
  if (pesos === 1) return 'un peso'
  const rest = upTo999999(pesos % 1e6)
  return join(
    millions > 0 && `${upTo999999(millions)} ${millions === 1 ? 'millón' : 'millones'}`,
    rest || 'de',
    'pesos'
  )
}

module.exports = { pesosInWords }
