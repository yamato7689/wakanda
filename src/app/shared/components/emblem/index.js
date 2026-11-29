import { useTheme } from '../../theme'

// Emblemas originales de la plataforma (no reproducen logotipos de terceros).
// Los colores salen de las variables del tema activo.
const c = (name, alpha) =>
  alpha === undefined ? `rgb(var(--${name}))` : `rgba(var(--${name}), ${alpha})`

const spin = (animated, cls) => (animated ? `origin-center ${cls}` : '')
const box = { transformBox: 'fill-box' }

const Defs = () => (
  <defs>
    <linearGradient id="emblem-metal" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" style={{ stopColor: c('vibranium-100') }} />
      <stop offset="100%" style={{ stopColor: c('vibranium-400') }} />
    </linearGradient>
    <radialGradient id="emblem-core">
      <stop offset="0%" style={{ stopColor: c('kimoyo-300') }} />
      <stop offset="60%" style={{ stopColor: c('kimoyo-500') }} />
      <stop offset="100%" style={{ stopColor: c('kimoyo-700'), stopOpacity: 0 }} />
    </radialGradient>
    <radialGradient id="emblem-reactor">
      <stop offset="0%" stopColor="#ffffff" />
      <stop offset="45%" style={{ stopColor: c('ember-400') }} />
      <stop offset="100%" style={{ stopColor: c('ember-500'), stopOpacity: 0 }} />
    </radialGradient>
  </defs>
)

// Wakanda: anillos con triángulos entrelazados y rombo central
const Tribal = ({ animated }) => (
  <>
    <g className={spin(animated, 'animate-spin-slow')} style={box}>
      <circle cx="50" cy="50" r="46" fill="none" stroke="url(#emblem-metal)" strokeWidth="1.5" strokeDasharray="2 4" />
    </g>
    <g className={spin(animated, 'animate-spin-slower')} style={box}>
      <polygon points="50,10 85,70 15,70" fill="none" style={{ stroke: c('kimoyo-500', 0.6) }} strokeWidth="1.2" />
      <polygon points="50,90 15,30 85,30" fill="none" style={{ stroke: c('kimoyo-500', 0.6) }} strokeWidth="1.2" />
    </g>
    <circle cx="50" cy="50" r="30" style={{ fill: c('onyx-900') }} stroke="url(#emblem-metal)" strokeWidth="2" />
    <path d="M50 28 L64 50 L50 72 L36 50 Z" fill="none" stroke="url(#emblem-metal)" strokeWidth="2" />
    <path d="M50 38 L57 50 L50 62 L43 50 Z" fill="url(#emblem-core)" />
    <circle cx="50" cy="50" r="18" fill="url(#emblem-core)" opacity="0.35" />
  </>
)

// Armadura: núcleo de energía con anillo segmentado y miras de HUD
const segments = Array.from({ length: 12 }, (_, i) => i * 30)
const Reactor = ({ animated }) => (
  <>
    <g className={spin(animated, 'animate-spin-slow')} style={box}>
      <circle cx="50" cy="50" r="46" fill="none" style={{ stroke: c('kimoyo-500', 0.7) }} strokeWidth="1.2" strokeDasharray="10 3 2 3" />
    </g>
    <g className={spin(animated, 'animate-spin-slower')} style={box}>
      {[0, 90, 180, 270].map((a) => (
        <path key={a} d="M50 6 L50 14" style={{ stroke: c('vibranium-300') }} strokeWidth="2" transform={`rotate(${a} 50 50)`} />
      ))}
    </g>
    <circle cx="50" cy="50" r="34" style={{ fill: c('onyx-900') }} stroke="url(#emblem-metal)" strokeWidth="2.5" />
    {segments.map((a) => (
      <rect key={a} x="47" y="20" width="6" height="9" rx="1" style={{ fill: c('ember-400', 0.85) }} transform={`rotate(${a} 50 50)`} />
    ))}
    <circle cx="50" cy="50" r="17" fill="none" stroke="url(#emblem-metal)" strokeWidth="2" />
    <circle cx="50" cy="50" r="15" fill="url(#emblem-reactor)" />
    <path d="M50 42 L57 50 L50 58 L43 50 Z" fill="#ffffff" opacity="0.85" />
  </>
)

const Emblem = ({ className = 'h-10 w-10', animated = false }) => {
  const { theme } = useTheme()
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <Defs />
      {theme === 'ironman' ? <Reactor animated={animated} /> : <Tribal animated={animated} />}
    </svg>
  )
}

export default Emblem
