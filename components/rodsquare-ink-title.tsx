'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import styles from './rodsquare-customizer.module.css'

const lines = ['Tu idea.', 'Tu polera.']

export function RodsquareInkTitle() {
  const [isCmyk, setIsCmyk] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setIsCmyk(true), 1800)
    return () => window.clearTimeout(timer)
  }, [])

  let letterIndex = 0

  return (
    <h1 className={`${styles.title} ${isCmyk ? styles.isCmyk : ''}`} aria-label="Tu idea. Tu polera.">
      <span aria-hidden="true">
        {lines.map((line) => (
          <span className={styles.inkLine} key={line}>
            {Array.from(line).map((letter) => {
              const index = letterIndex++
              return letter === ' ' ? '\u00a0' : (
                <span key={index} className={styles.ink} data-ink={letter} style={{ '--i': index } as CSSProperties}>
                  {letter}
                </span>
              )
            })}
          </span>
        ))}
      </span>
    </h1>
  )
}
