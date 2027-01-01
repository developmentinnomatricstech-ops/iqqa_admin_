import { createContext, useContext, useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { Button } from '../components/ui'

const STORAGE_KEY = 'iqqa-theme'
const ThemeContext = (globalThis.__iqqaThemeContext ??= createContext(null))

function preferredTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {}
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function applyTheme(theme) {
  const isDark = theme === 'dark'
  document.documentElement.classList.toggle('dark', isDark)
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', isDark ? '#09090b' : '#ffffff')
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(preferredTheme)

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)')
    const onMedia = (event) => {
      try {
        if (!localStorage.getItem(STORAGE_KEY)) setTheme(event.matches ? 'dark' : 'light')
      } catch {}
    }
    const onStorage = (event) => {
      if (event.key === STORAGE_KEY && (event.newValue === 'light' || event.newValue === 'dark')) {
        setTheme(event.newValue)
      }
    }
    media?.addEventListener('change', onMedia)
    window.addEventListener('storage', onStorage)
    return () => {
      media?.removeEventListener('change', onMedia)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  function toggleTheme() {
    setTheme((current) => {
      const next = current === 'dark' ? 'light' : 'dark'
      try { localStorage.setItem(STORAGE_KEY, next) } catch {}
      return next
    })
  }

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  const [fallbackTheme, setFallbackTheme] = useState(preferredTheme)
  if (context) return context
  return {
    theme: fallbackTheme,
    toggleTheme: () => {
      const next = (document.documentElement.classList.contains('dark') ? 'light' : 'dark')
      try { localStorage.setItem(STORAGE_KEY, next) } catch {}
      applyTheme(next)
      setFallbackTheme(next)
    },
  }
}

export function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode'
  return <Button variant="ghost" aria-label={label} title={label} className={`p-2 ${className}`} onClick={toggleTheme}>
    {isDark ? <Sun size={17} className="text-accent transition-transform duration-300 hover:rotate-45" /> : <Moon size={17} className="transition-transform duration-300 hover:-rotate-12" />}
  </Button>
}
