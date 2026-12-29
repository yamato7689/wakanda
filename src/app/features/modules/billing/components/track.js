import { useEffect, useState } from 'react'

const widths = { pending: '3.5rem', processing: '55%', paid: '100%' }

// La barra y el punto del icono, como recorrido del pago: la barra llega al
// punto cuando el pago queda hecho. El estado siempre va también en palabras.
const Track = ({ state, animate, className = '' }) => {
  const [ready, setReady] = useState(!animate)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(frame)
  }, [])
  return (
    <div aria-hidden="true" className={`flex items-center gap-2 ${className}`}>
      <div className="h-1.5 flex-1 rounded-sm bg-onyx-800">
        <div
          className="h-full rounded-sm bg-kimoyo-500 transition-all duration-700 ease-out motion-reduce:transition-none"
          style={{ width: widths[ready ? state : 'pending'] }}
        />
      </div>
      <div
        className={`h-3 w-3 rounded-full transition-colors delay-500 motion-reduce:transition-none ${
          ready && state === 'paid' ? 'bg-kimoyo-500' : 'bg-onyx-700'
        }`}
      />
    </div>
  )
}

export default Track
