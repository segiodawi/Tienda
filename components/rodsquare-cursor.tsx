'use client'

import { createPortal } from 'react-dom'
import { useEffect, useRef, useState } from 'react'
import styles from './rodsquare-store.module.css'

const TRAIL_COUNT = 16
const TEAR_COUNT = 7
const TRAIL_INTERVAL_MS = 28
const TRAIL_DURATION_MS = 460

export function RodsquareCursor() {
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const trailRefs = useRef<Array<HTMLSpanElement | null>>([])
  const tearRefs = useRef<Array<HTMLSpanElement | null>>([])

  useEffect(() => {
    const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (hasFinePointer) setPortalRoot(document.body)
  }, [])

  useEffect(() => {
    if (!portalRoot) return

    const cursor = cursorRef.current
    if (!cursor) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const root = document.documentElement
    const trailAnimations: Array<Animation | null> = Array(TRAIL_COUNT).fill(null)
    const tearAnimations: Array<Animation | null> = Array(TEAR_COUNT).fill(null)
    let animationFrame = 0
    let trailIndex = 0
    let lastTrailTime = 0
    let pointerX = 0
    let pointerY = 0
    let targetX = 0
    let targetY = 0
    let joltTimeout = 0

    const cancelAnimations = () => {
      trailAnimations.forEach((animation, index) => {
        animation?.cancel()
        trailAnimations[index] = null
      })
      tearAnimations.forEach((animation, index) => {
        animation?.cancel()
        tearAnimations[index] = null
      })
    }

    const handleMotionPreferenceChange = () => {
      if (!prefersReducedMotion.matches) return

      cursor.dataset.visible = 'false'
      cursor.dataset.active = 'false'
      delete root.dataset.rsCursor
      delete root.dataset.rsJolt

      if (animationFrame) {
        window.cancelAnimationFrame(animationFrame)
        animationFrame = 0
      }
      if (joltTimeout) {
        window.clearTimeout(joltTimeout)
        joltTimeout = 0
      }
      cancelAnimations()
    }

    const spawnTrail = (x: number, y: number, now: number) => {
      if (lastTrailTime && now - lastTrailTime < TRAIL_INTERVAL_MS) return
      lastTrailTime = now

      const index = trailIndex
      const trail = trailRefs.current[index]
      if (!trail) return

      trailAnimations[index]?.cancel()
      trail.style.left = `${x}px`
      trail.style.top = `${y}px`
      trailAnimations[index] = trail.animate(
        [
          { opacity: 0.92, transform: 'translate(-50%, -50%) scale(1)' },
          { opacity: 0, transform: 'translate(-50%, -50%) scale(0.18)' },
        ],
        { duration: TRAIL_DURATION_MS, easing: 'linear', fill: 'forwards' },
      )
      trailIndex = (index + 1) % TRAIL_COUNT
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || prefersReducedMotion.matches) {
        cursor.dataset.visible = 'false'
        delete root.dataset.rsCursor
        return
      }

      root.dataset.rsCursor = 'enabled'
      pointerX = event.clientX
      pointerY = event.clientY
      targetX = pointerX
      targetY = pointerY

      if (!animationFrame) {
        animationFrame = window.requestAnimationFrame(() => {
          cursor.style.setProperty('--rs-cursor-x', `${targetX}px`)
          cursor.style.setProperty('--rs-cursor-y', `${targetY}px`)
          cursor.dataset.visible = 'true'
          animationFrame = 0
        })
      }

      spawnTrail(pointerX, pointerY, performance.now())
    }

    const handlePointerOver = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return

      const target = event.target
      const isInteractive =
        target instanceof Element &&
        Boolean(target.closest('a, button, summary, [role="button"]'))

      cursor.dataset.active = String(isInteractive)
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0 || prefersReducedMotion.matches) return

      root.dataset.rsCursor = 'enabled'
      cursor.style.setProperty('--rs-cursor-x', `${event.clientX}px`)
      cursor.style.setProperty('--rs-cursor-y', `${event.clientY}px`)
      cursor.dataset.visible = 'true'
      cursor.dataset.pressed = 'true'

      tearRefs.current.forEach((tear, index) => {
        if (!tear) return

        const noisy = Math.random() < 0.35
        const height = noisy ? 8 + Math.random() * 22 : 1 + Math.random() * 4
        const offsetY = (Math.random() - 0.5) * 140
        const offsetX = (Math.random() - 0.5) * 80
        tear.dataset.noise = String(noisy)
        tear.style.top = `${event.clientY + offsetY}px`
        tear.style.height = `${height}px`
        tearAnimations[index]?.cancel()
        tearAnimations[index] = tear.animate(
          [
            { opacity: 1, transform: 'translateX(0px)' },
            { opacity: 0.7, transform: `translateX(${offsetX}px)`, offset: 0.25 },
            { opacity: 1, transform: `translateX(${-offsetX * 1.4}px)`, offset: 0.5 },
            { opacity: 0.5, transform: `translateX(${offsetX * 0.5}px)`, offset: 0.75 },
            { opacity: 0, transform: 'translateX(0px)' },
          ],
          { duration: 400, delay: Math.random() * 120, easing: 'steps(4, end)', fill: 'forwards' },
        )
      })

      if (joltTimeout) window.clearTimeout(joltTimeout)
      root.dataset.rsJolt = 'false'
      void root.offsetWidth
      root.dataset.rsJolt = 'true'
      joltTimeout = window.setTimeout(() => {
        delete root.dataset.rsJolt
        joltTimeout = 0
      }, 260)
    }

    const handlePointerUp = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') cursor.dataset.pressed = 'false'
    }

    const handlePointerLeave = () => {
      cursor.dataset.visible = 'false'
      cursor.dataset.active = 'false'
      cursor.dataset.pressed = 'false'
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('pointerover', handlePointerOver, { passive: true })
    window.addEventListener('pointerdown', handlePointerDown, { passive: true })
    window.addEventListener('pointerup', handlePointerUp, { passive: true })
    window.addEventListener('blur', handlePointerLeave)
    document.addEventListener('mouseleave', handlePointerLeave)
    prefersReducedMotion.addEventListener('change', handleMotionPreferenceChange)

    return () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame)
      if (joltTimeout) window.clearTimeout(joltTimeout)

      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerover', handlePointerOver)
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('blur', handlePointerLeave)
      document.removeEventListener('mouseleave', handlePointerLeave)
      prefersReducedMotion.removeEventListener('change', handleMotionPreferenceChange)
      cancelAnimations()
      delete root.dataset.rsCursor
      delete root.dataset.rsJolt
    }
  }, [portalRoot])

  if (!portalRoot) return null

  return createPortal(
    <>
      {Array.from({ length: TRAIL_COUNT }, (_, index) => (
        <span
          key={`trail-${index}`}
          ref={(element) => {
            trailRefs.current[index] = element
          }}
          className={styles.cursorTrail}
          aria-hidden="true"
        />
      ))}
      {Array.from({ length: TEAR_COUNT }, (_, index) => (
        <span
          key={`tear-${index}`}
          ref={(element) => {
            tearRefs.current[index] = element
          }}
          className={styles.clickTear}
          aria-hidden="true"
        />
      ))}
      <div ref={cursorRef} className={styles.cursor} aria-hidden="true">
        <span className={styles.cursorRing} />
        <span className={styles.cursorDot} />
      </div>
    </>,
    portalRoot,
  )
}
