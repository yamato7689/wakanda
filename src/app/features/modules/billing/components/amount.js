import { formatMoney } from '../format'

// El valor manda en la página. Baja de tamaño si tiene muchas cifras, para que
// quepa en un celular angosto sin partirse.
const Amount = ({ cents, size = 6.5, className = '' }) => {
  const text = formatMoney(cents)
  return (
    <p
      className={`whitespace-nowrap font-medium leading-none tracking-[-0.035em] text-vibranium-100 ${className}`}
      style={{ fontSize: `min(${text.length > 9 ? Math.min(size, 5) : size}rem, ${Math.floor(150 / text.length)}vw)` }}
    >
      {text}
    </p>
  )
}

export default Amount
