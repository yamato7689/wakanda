import { useTheme } from '../../theme'

// Marca simple y original para cada tema (sin logotipos de terceros), sobre el
// mismo cuadro oscuro del icono de los clientes
const Emblem = ({ className = 'h-8 w-8' }) => {
  const { theme } = useTheme()
  return (
    <svg viewBox="0 0 128 128" className={className} aria-hidden="true">
      <rect width="128" height="128" rx="28" className="fill-action" />
      {theme === 'ironman' ? (
        <>
          <circle cx="64" cy="64" r="36" fill="none" stroke="#F2C14E" strokeWidth="10" />
          <circle cx="64" cy="64" r="16" fill="#E5323D" />
        </>
      ) : (
        <>
          <path d="M64 24 104 64 64 104 24 64Z" fill="none" stroke="#ECE8F7" strokeWidth="10" strokeLinejoin="round" />
          <path d="M64 47 81 64 64 81 47 64Z" fill="#9B73FF" />
        </>
      )}
    </svg>
  )
}

export default Emblem
