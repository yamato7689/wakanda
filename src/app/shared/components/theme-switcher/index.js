import { themes, useTheme } from '../../theme'

// Selector de tema: un punto de color por tema
const ThemeSwitcher = ({ className = '' }) => {
  const { theme, setTheme } = useTheme()
  return (
    <div role="radiogroup" aria-label="Tema de diseño" className={`flex items-center gap-1 ${className}`}>
      {themes.map((t) => {
        const active = t.id === theme
        return (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={active}
            title={`Tema ${t.name}`}
            onClick={() => setTheme(t.id)}
            className={`flex items-center gap-2 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
              active ? 'bg-onyx-800 text-vibranium-100' : 'text-vibranium-400 hover:text-vibranium-200'
            }`}
          >
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: t.swatch[0] }} />
            <span className="hidden sm:inline">{t.name}</span>
          </button>
        )
      })}
    </div>
  )
}

export default ThemeSwitcher
