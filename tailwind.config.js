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
        action: { DEFAULT: withVar('action'), hover: withVar('action-hover'), text: withVar('action-text') },
      },
      fontFamily: {
        sans: ['"Schibsted Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
}
