const steps = [
  'Se abre Wompi, la pasarela de pagos de Bancolombia, y eliges cómo pagar.',
  'Escribes tus datos en Wompi. Esta página no los ve ni los guarda.',
  'Vuelves aquí y te mostramos si el pago quedó aprobado.',
]

const HowItWorks = () => (
  <>
    <h2 className="font-semibold text-vibranium-100">Así funciona el pago</h2>
    <ol className="mt-4 space-y-4 text-[15px] leading-relaxed text-vibranium-300">
      {steps.map((step, i) => (
        <li key={step} className="flex gap-4">
          <span className="tabular-nums text-vibranium-400">{i + 1}</span>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  </>
)

export default HowItWorks
