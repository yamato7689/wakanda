// Emblema original de la plataforma: anillos concéntricos con
// motivos geométricos. No reproduce logotipos de terceros.
const Emblem = ({ className = 'h-10 w-10', animated = false }) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="emblem-metal" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#f1f2f6" />
        <stop offset="100%" stopColor="#8d93a6" />
      </linearGradient>
      <radialGradient id="emblem-core">
        <stop offset="0%" stopColor="#e9d5ff" />
        <stop offset="60%" stopColor="#a855f7" />
        <stop offset="100%" stopColor="#7e22ce" stopOpacity="0" />
      </radialGradient>
    </defs>
    <g
      className={animated ? 'origin-center animate-spin-slow' : ''}
      style={{ transformBox: 'fill-box' }}
    >
      <circle cx="50" cy="50" r="46" fill="none" stroke="url(#emblem-metal)" strokeWidth="1.5" strokeDasharray="2 4" />
    </g>
    <g
      className={animated ? 'origin-center animate-spin-slower' : ''}
      style={{ transformBox: 'fill-box' }}
    >
      <polygon points="50,10 85,70 15,70" fill="none" stroke="#a855f7" strokeOpacity="0.6" strokeWidth="1.2" />
      <polygon points="50,90 15,30 85,30" fill="none" stroke="#a855f7" strokeOpacity="0.6" strokeWidth="1.2" />
    </g>
    <circle cx="50" cy="50" r="30" fill="#0a0910" stroke="url(#emblem-metal)" strokeWidth="2" />
    <path d="M50 28 L64 50 L50 72 L36 50 Z" fill="none" stroke="url(#emblem-metal)" strokeWidth="2" />
    <path d="M50 38 L57 50 L50 62 L43 50 Z" fill="url(#emblem-core)" />
    <circle cx="50" cy="50" r="18" fill="url(#emblem-core)" opacity="0.35" />
  </svg>
)

export default Emblem
