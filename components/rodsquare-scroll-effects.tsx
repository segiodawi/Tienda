'use client'

import { useEffect } from 'react'
import styles from './rodsquare-store.module.css'

export function RodsquareScrollEffects() {
  useEffect(() => {
    const progress = document.getElementById('rs-prog')
    const header = document.querySelector<HTMLElement>('[data-site-header]')

    if (!progress || !header) return

    const updateScrollState = () => {
      const { scrollTop, scrollHeight, clientHeight } = document.documentElement
      const scrollableHeight = scrollHeight - clientHeight
      const percent = scrollableHeight > 0 ? (scrollTop / scrollableHeight) * 100 : 0

      progress.style.width = `${percent}%`
      header.classList.toggle(styles.stickyEffects, scrollTop > 8)
    }

    updateScrollState()
    window.addEventListener('scroll', updateScrollState, { passive: true })
    window.addEventListener('resize', updateScrollState)

    return () => {
      window.removeEventListener('scroll', updateScrollState)
      window.removeEventListener('resize', updateScrollState)
    }
  }, [])

  return <div id="rs-prog" className={styles.scrollProgress} aria-hidden="true" />
}
