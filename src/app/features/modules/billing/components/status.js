import { today } from '../format'

const Status = ({ invoice }) => {
  const [label, color] =
    invoice.status === 'paid'
      ? ['Pagado', 'text-vibranium-300']
      : invoice.status === 'void'
      ? ['Anulado', 'text-vibranium-500']
      : invoice.dueDate < today()
      ? ['Vencido', 'text-ember-400']
      : ['Pendiente', 'text-kimoyo-300']
  return <span className={`text-xs font-medium ${color}`}>{label}</span>
}

export default Status
