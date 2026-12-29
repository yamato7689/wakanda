import { themes, useTheme } from '../../theme'

// Selector de tema: la forma de cada marca, rombo o círculo
const shapes = {
  wakanda: <path d="M8 1.5 14.5 8 8 14.5 1.5 8Z" />,
  ironman: <circle cx="8" cy="8" r="5.5" />,
}

const ThemeSwitcher = () => {
  const { theme, setTheme } = useTheme()
  return (
    <div role="radiogroup" aria-label="Tema de diseño" className="flex items-center">
      {themes.map((t) => {
        const active = t.id === theme
        return (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={t.name}
            title={`Tema ${t.name}`}
            onClick={() => setTheme(t.id)}
            className={`flex h-10 w-10 items-center justify-center rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-kimoyo-400 ${
              active ? 'text-kimoyo-400' : 'text-vibranium-500 hover:text-vibranium-100'
            }`}
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              {shapes[t.id]}
            </svg>
          </button>
        )
      })}
    </div>
  )
}

export default ThemeSwitcher
