import { useRef, useState } from 'react'
import { formatMoney } from '../format'

// El valor fijo, los consumos que se le suman y el total. Los campos se leen
// con readItems al enviar el formulario. `children` va junto al valor fijo.
const ChargeFields = ({ label, pesos = '', items = [], children }) => {
  const nextKey = useRef(items.length)
  const [fixed, setFixed] = useState(String(pesos))
  const [rows, setRows] = useState(() =>
    items.map((i, key) => ({ key, concept: i.concept, pesos: i.amountInCents ? String(i.amountInCents / 100) : '' }))
  )
  const change = (key, values) => setRows((all) => all.map((r) => (r.key === key ? { ...r, ...values } : r)))
  const total = [fixed, ...rows.map((r) => r.pesos)].reduce((sum, value) => sum + (Number(value) || 0), 0)

  return (
    <>
      <label className="block">
        <span className="label">{label}</span>
        <input
          name="pesos"
          type="number"
          min="1"
          step="1"
          required
          className="input mt-2 h-12"
          value={fixed}
          onChange={(e) => setFixed(e.target.value)}
        />
      </label>
      {children}
      <fieldset className="sm:col-span-2">
        <legend className="label">Consumos variables</legend>
        {rows.map((r) => (
          <div key={r.key} className="mt-2 flex flex-wrap items-center gap-2">
            <input
              type="text"
              name="itemConcept"
              aria-label="Consumo"
              placeholder="Google Cloud, diciembre"
              maxLength={120}
              required
              className="input h-12 flex-1 basis-full sm:basis-0"
              value={r.concept}
              onChange={(e) => change(r.key, { concept: e.target.value })}
            />
            <input
              name="itemPesos"
              type="number"
              min="1"
              step="1"
              aria-label={`Valor de ${r.concept || 'el consumo'} (COP)`}
              placeholder="Valor (COP)"
              required
              className="input h-12 min-w-0 flex-1 sm:w-40 sm:flex-none"
              value={r.pesos}
              onChange={(e) => change(r.key, { pesos: e.target.value })}
            />
            <button
              type="button"
              className="btn-ghost h-12 px-3"
              aria-label={`Quitar ${r.concept || 'consumo'}`}
              onClick={() => setRows((all) => all.filter((x) => x.key !== r.key))}
            >
              Quitar
            </button>
          </div>
        ))}
        <button
          type="button"
          className="btn-ghost mt-2 border border-onyx-600 text-vibranium-100"
          disabled={rows.length >= 20}
          onClick={() => setRows((all) => [...all, { key: nextKey.current++, concept: '', pesos: '' }])}
        >
          Agregar consumo
        </button>
        <p className="mt-5 flex items-baseline justify-between border-t border-onyx-700 pt-4 text-vibranium-300">
          Total del cobro
          <output className="text-xl font-semibold text-vibranium-100">{formatMoney(total * 100)}</output>
        </p>
      </fieldset>
    </>
  )
}

// Una línea vacía no cuenta; una sin valor queda en cero
export const readItems = (formData) => {
  const pesos = formData.getAll('itemPesos')
  return formData
    .getAll('itemConcept')
    .map((concept, n) => ({ concept, amountInCents: Number(pesos[n]) * 100 }))
    .filter((i) => i.concept.trim() || i.amountInCents)
}

export default ChargeFields
