import { useTheme } from '../../theme'

// Marca simple y original para cada tema (sin logotipos de terceros)
const c = (name) => `rgb(var(--${name}))`

const Emblem = ({ className = 'h-7 w-7' }) => {
  const { theme } = useTheme()
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      {theme === 'ironman' ? (
        <>
          <circle cx="16" cy="16" r="13" fill="none" style={{ stroke: c('vibranium-100') }} strokeWidth="2.5" />
          <circle cx="16" cy="16" r="6" style={{ fill: c('kimoyo-400') }} />
        </>
      ) : (
        <>
          <path d="M16 3 L29 16 L16 29 L3 16 Z" fill="none" style={{ stroke: c('vibranium-100') }} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M16 10 L22 16 L16 22 L10 16 Z" style={{ fill: c('kimoyo-400') }} />
        </>
      )}
    </svg>
  )
}

// La misma marca, enorme y en un tono apenas distinto del fondo. Va una sola vez
// por página, detrás del título de bienvenida.
export const BigEmblem = () => {
  const { theme } = useTheme()
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className="pointer-events-none absolute -right-[45vw] top-24 w-[120vw] sm:-right-[12vw] sm:-top-[6vw] sm:w-[64vw]"
    >
      {theme === 'ironman' ? (
        <>
          <circle cx="16" cy="16" r="12.5" fill="none" style={{ stroke: c('onyx-900') }} strokeWidth="5" />
          <circle cx="16" cy="16" r="5.5" style={{ fill: c('onyx-900') }} />
        </>
      ) : (
        <>
          <path d="M16 3.5 L28.5 16 L16 28.5 L3.5 16 Z" fill="none" style={{ stroke: c('onyx-900') }} strokeWidth="4" />
          <path d="M16 10 L22 16 L16 22 L10 16 Z" style={{ fill: c('onyx-900') }} />
        </>
      )}
    </svg>
  )
}

export default Emblem
