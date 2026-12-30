import { formatMoney } from '../format'

// Qué suma el valor: el fijo y los consumos. Los cobros sin consumos no traen
// líneas, y con las funciones anteriores a este cambio el campo no viene.
const Breakdown = ({ lines = [], className = '' }) =>
  lines.length > 0 && (
    <ul aria-label="Detalle del cobro" className={`divide-y divide-onyx-700 border-y border-onyx-700 text-[15px] ${className}`}>
      {lines.map((line, n) => (
        <li key={n} className="flex items-baseline gap-4 py-3">
          <span className="min-w-0 flex-1 break-words text-vibranium-300">{line.concept}</span>
          <span className="whitespace-nowrap text-vibranium-100">{formatMoney(line.amountInCents)}</span>
        </li>
      ))}
    </ul>
  )

export default Breakdown
