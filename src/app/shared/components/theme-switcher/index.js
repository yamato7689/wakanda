import { themes, useTheme } from '../../theme'

// Selector de tema: un botón por tema con su muestra de color
const ThemeSwitcher = ({ className = '' }) => {
  const { theme, setTheme } = useTheme()
  return (
    <div
      role="radiogroup"
      aria-label="Tema de diseño"
      className={`flex items-center gap-1 rounded-xl border border-vibranium-500/25 bg-onyx-900/80 p-1 ${className}`}
    >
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
            className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
              active
                ? 'bg-kimoyo-600/25 text-white shadow-[inset_0_0_0_1px_rgba(var(--glow),0.5)]'
                : 'text-vibranium-400 hover:text-white'
            }`}
          >
            <span
              className="h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-white/20"
              style={{
                background: `linear-gradient(135deg, ${t.swatch[0]} 50%, ${t.swatch[1]} 50%)`,
              }}
            />
            <span className="hidden sm:inline">{t.name}</span>
          </button>
        )
      })}
    </div>
  )
}

export default ThemeSwitcher
