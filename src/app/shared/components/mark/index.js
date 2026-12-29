// El icono de public/favicon.svg, para que la página se reconozca en la pestaña
const Mark = ({ className = 'h-8 w-8' }) => (
  <svg viewBox="0 0 128 128" className={className} aria-hidden="true">
    <rect width="128" height="128" rx="28" fill="#0B0D11" />
    <g transform="translate(-6 -7)">
      <path d="M76 22V80Q76 100 58 100Q40 100 40 82" fill="none" stroke="#E6EAF2" strokeWidth="16" />
      <circle cx="100" cy="98" r="9" fill="#4D8BFF" />
      <rect x="38" y="112" width="40" height="8" rx="3" fill="#4D8BFF" />
    </g>
  </svg>
)

export default Mark
