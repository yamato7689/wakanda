module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Negro profundo de la noche
        onyx: {
          950: '#050407',
          900: '#0a0910',
          800: '#121019',
          700: '#1b1825',
          600: '#272236',
        },
        // Brillo púrpura (energía)
        kimoyo: {
          300: '#d8b4fe',
          400: '#c084fc',
          500: '#a855f7',
          600: '#9333ea',
          700: '#7e22ce',
        },
        // Plata metálica
        vibranium: {
          100: '#f1f2f6',
          200: '#d9dce5',
          300: '#b8bdcc',
          400: '#8d93a6',
          500: '#646a7d',
        },
        // Acento dorado/ámbar de los patrones
        ember: {
          400: '#f5b851',
          500: '#e09a2d',
        },
      },
      fontFamily: {
        display: ['Orbitron', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Rajdhani', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 24px -4px rgba(168, 85, 247, 0.55)',
        'glow-lg': '0 0 48px -6px rgba(168, 85, 247, 0.65)',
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
