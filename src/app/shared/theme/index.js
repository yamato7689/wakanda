import { createContext, useContext, useEffect, useState } from 'react'
import { paintBrowserBar } from '../site'

// Temas disponibles. Para agregar uno nuevo: definir sus variables en
// src/index.css bajo [data-theme='<id>'] y añadirlo a esta lista.
export const themes = [
  { id: 'wakanda', name: 'Wakanda' },
  { id: 'ironman', name: 'Iron Man' },
]

const STORAGE_KEY = 'wakanda-theme'
const ThemeContext = createContext({ theme: 'wakanda', setTheme: () => {} })

const readStored = () => {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    return themes.some((t) => t.id === saved) ? saved : themes[0].id
  } catch {
    return themes[0].id
  }
}

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(readStored)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    paintBrowserBar()
    try {
      window.localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // Sin almacenamiento (modo privado): el tema solo dura esta visita
    }
  }, [theme])

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)
