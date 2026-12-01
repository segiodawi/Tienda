'use client'

import { useEffect, useRef, useState } from 'react'
import styles from './rodsquare-vice-screen-effects.module.css'

function formatClock(date: Date) {
  const hours = date.getHours() % 12 || 12
  const period = date.getHours() >= 12 ? 'PM' : 'AM'

  return `${String(hours).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')} ${period}`
}

export function RodsquareViceScreenEffects() {
  const [clock, setClock] = useState('')
  const tearRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = document.documentElement
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let lastScrollY = window.scrollY
    let lastTearAt = 0
    let tearTimer: number | undefined
    let activeTearTimer: number | undefined

    const isViceCity = () => root.getAttribute('data-theme') === 'vice'

    const triggerTear = () => {
      const tear = tearRef.current

      if (
        !tear ||
        !isViceCity() ||
        document.hidden ||
        root.classList.contains('rs-lite') ||
        reducedMotion.matches
      ) {
        return
      }

      tear.style.top = `${Math.random() * 85}vh`
      tear.classList.remove(styles.tearActive)
      void tear.offsetWidth
      tear.classList.add(styles.tearActive)

      if (activeTearTimer !== undefined) {
        window.clearTimeout(activeTearTimer)
      }
      activeTearTimer = window.setTimeout(() => {
        tear.classList.remove(styles.tearActive)
        activeTearTimer = undefined
      }, 500)
    }

    const updateClock = () => {
      if (isViceCity()) {
        setClock(formatClock(new Date()))
      }
    }

    const scheduleTear = () => {
      triggerTear()
      tearTimer = window.setTimeout(scheduleTear, 4000 + Math.random() * 8000)
    }

    const handleScroll = () => {
      const currentY = window.scrollY
      const now = Date.now()

      if (now - lastTearAt < 1200 || !isViceCity()) return

      if (Math.abs(currentY - lastScrollY) > 600 && !reducedMotion.matches) {
        lastTearAt = now
        triggerTear()
      }

      lastScrollY = currentY
    }

    const themeObserver = new MutationObserver(() => {
      if (!isViceCity()) return

      lastScrollY = window.scrollY
      updateClock()
      triggerTear()
    })

    updateClock()
    const clockTimer = window.setInterval(updateClock, 1000)
    tearTimer = window.setTimeout(scheduleTear, 3000)
    themeObserver.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.clearInterval(clockTimer)
      window.clearTimeout(tearTimer)
      if (activeTearTimer !== undefined) window.clearTimeout(activeTearTimer)
      themeObserver.disconnect()
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  return (
    <div className={styles.effects} aria-hidden="true">
      <div className={styles.scanlines} />
      <div className={styles.vignette} />
      <div className={`${styles.flicker} ${styles.heavy}`} />
      <div className={`${styles.tracking} ${styles.heavy}`} />
      <div ref={tearRef} className={styles.tear} />
      <div className={styles.osd}>
        <span className={styles.recordingDot} />
        <span>PLAY ▶ SP</span>
      </div>
      <div className={styles.time}>
        {clock || '--:--:-- AM'} <span>DEC. 01 1986</span>
      </div>
    </div>
  )
}
