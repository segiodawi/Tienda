'use client'

import { useEffect, useRef, useState } from 'react'
import styles from './rodsquare-theme-toggle.module.css'

const THEME_STORAGE_KEY = 'rs-theme'

type Theme = 'vhs' | 'vice'

function readSavedTheme(): Theme {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'vice' ? 'vice' : 'vhs'
  } catch {
    return 'vhs'
  }
}

function applyTheme(theme: Theme) {
  const root = document.documentElement

  if (theme === 'vice') {
    root.setAttribute('data-theme', 'vice')
  } else {
    root.removeAttribute('data-theme')
  }

  document
    .querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'vice' ? '#12002b' : '#050505')
}

export function RodsquareThemeToggle() {
  const [theme, setTheme] = useState<Theme>('vhs')
  const fadeTimeout = useRef<number | null>(null)

  useEffect(() => {
    const savedTheme = readSavedTheme()
    applyTheme(savedTheme)
    setTheme(savedTheme)

    return () => {
      if (fadeTimeout.current !== null) {
        window.clearTimeout(fadeTimeout.current)
      }
    }
  }, [])

  const toggleTheme = () => {
    const nextTheme: Theme = theme === 'vice' ? 'vhs' : 'vice'
    const root = document.documentElement

    root.classList.add('rs-theme-fade')
    applyTheme(nextTheme)
    setTheme(nextTheme)

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme)
    } catch {
      // Keep the current page usable when browser storage is unavailable.
    }

    if (fadeTimeout.current !== null) {
      window.clearTimeout(fadeTimeout.current)
    }
    fadeTimeout.current = window.setTimeout(() => {
      root.classList.remove('rs-theme-fade')
      fadeTimeout.current = null
    }, 450)
  }

  const isViceCity = theme === 'vice'

  return (
    <button
      className={styles.themeToggle}
      type="button"
      aria-pressed={isViceCity}
      aria-label={isViceCity ? 'Volver al tema VHS' : 'Activar el tema Vice City'}
      onClick={toggleTheme}
    >
      <span className={styles.fullLabel}>{isViceCity ? '◀ Volver a VHS' : '▶ Modo Vice City'}</span>
      <span className={styles.compactLabel} aria-hidden="true">
        {isViceCity ? 'VHS' : 'VICE'}
      </span>
    </button>
  )
}
