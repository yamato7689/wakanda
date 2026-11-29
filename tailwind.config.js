// Color con soporte de opacidad (bg-kimoyo-500/20) a partir de una variable
// CSS con canales "r, g, b"
const withVar = (name) => ({ opacityValue }) =>
  opacityValue === undefined
    ? `rgb(var(--${name}))`
    : `rgba(var(--${name}), ${opacityValue})`

const shades = (color, steps) =>
  Object.fromEntries(steps.map((n) => [n, withVar(`${color}-${n}`)]))

module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      // Los colores salen de variables CSS (ver src/index.css), así cada
      // tema solo redefine las variables. Los nombres son los del tema
      // Wakanda, pero en otros temas cambian de valor.
      colors: {
        onyx: shades('onyx', [950, 900, 800, 700, 600]),
        kimoyo: shades('kimoyo', [300, 400, 500, 600, 700]),
        vibranium: shades('vibranium', [100, 200, 300, 400, 500]),
        ember: shades('ember', [400, 500]),
      },
      fontFamily: {
        display: ['var(--font-display)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['var(--font-body)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 24px -4px rgba(var(--glow), 0.55)',
        'glow-lg': '0 0 48px -6px rgba(var(--glow), 0.65)',
      },
      keyframes: {
        'spin-slow': { to: { transform: 'rotate(360deg)' } },
        pulseGlow: {
          '0%, 100%': { opacity: 0.55 },
          '50%': { opacity: 1 },
        },
      },
      animation: {
        'spin-slow': 'spin-slow 40s linear infinite',
        'spin-slower': 'spin-slow 80s linear infinite reverse',
        'pulse-glow': 'pulseGlow 4s ease-in-out infinite',
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
}
