import { useTheme } from '../../theme'

// Marca simple y original para cada tema (sin logotipos de terceros)
const c = (name) => `rgb(var(--${name}))`

const Emblem = ({ className = 'h-7 w-7' }) => {
  const { theme } = useTheme()
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      {theme === 'ironman' ? (
        <>
          <circle cx="16" cy="16" r="13" fill="none" style={{ stroke: c('ember-400') }} strokeWidth="2" />
          <circle cx="16" cy="16" r="6" style={{ fill: c('kimoyo-500') }} />
        </>
      ) : (
        <>
          <path d="M16 3 L28 16 L16 29 L4 16 Z" fill="none" style={{ stroke: c('vibranium-300') }} strokeWidth="2" strokeLinejoin="round" />
          <path d="M16 10 L22 16 L16 22 L10 16 Z" style={{ fill: c('kimoyo-500') }} />
        </>
      )}
    </svg>
  )
}

export default Emblem
