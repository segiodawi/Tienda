'use client'

import Image from 'next/image'
import { useEffect, useRef } from 'react'
import styles from './rodsquare-store.module.css'

type StickerMotion = {
  x: number
  y: number
  velocityX: number
  velocityY: number
  base: number
  rotation: number
  rotationVelocity: number
  scale: number
  positioned: boolean
}

const REPULSION_RADIUS = 150
const CLICK_RADIUS = 400
const POINTER_OFFSCREEN = -9999

export function RodsquareStickerGrid({ images }: { images: readonly string[] }) {
  const gridRef = useRef<HTMLDivElement>(null)
  const tileRefs = useRef<Array<HTMLElement | null>>([])
  const motionStates = useRef<StickerMotion[]>([])
  const pointer = useRef({ x: POINTER_OFFSCREEN, y: POINTER_OFFSCREEN })
  const animationFrame = useRef<number | null>(null)
  const pointerResetTimeout = useRef<number | null>(null)
  const isVisible = useRef(true)
  const prefersReducedMotion = useRef(false)

  if (motionStates.current.length !== images.length) {
    motionStates.current = images.map(() => {
      const angle = Math.random() * Math.PI * 2
      const base = 0.5 + Math.random() * 0.7
      return {
        x: 0,
        y: 0,
        velocityX: Math.cos(angle) * base,
        velocityY: Math.sin(angle) * base,
        base,
        rotation: Math.random() * 20 - 10,
        rotationVelocity: (Math.random() - 0.5) * 0.6,
        scale: 1,
        positioned: false,
      }
    })
  }

  useEffect(() => {
    const grid = gridRef.current
    const section = grid?.closest<HTMLElement>(`.${styles.stickerSection}`)
    if (!grid || !section) return

    prefersReducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let deskWidth = 0
    let deskHeight = 0

    const applyTransform = (tile: HTMLElement, state: StickerMotion) => {
      tile.style.transform = `translate3d(${state.x.toFixed(1)}px, ${state.y.toFixed(1)}px, 0) rotate(${state.rotation.toFixed(1)}deg) scale(${state.scale.toFixed(3)})`
    }

    const syncLayout = () => {
      const bounds = grid.getBoundingClientRect()
      deskWidth = bounds.width
      deskHeight = bounds.height
      if (!deskWidth || !deskHeight) return

      motionStates.current.forEach((state, index) => {
        const tile = tileRefs.current[index]
        if (!tile) return

        const width = tile.offsetWidth || 110
        const height = tile.offsetHeight || width
        const maxX = Math.max(1, deskWidth - width)
        const maxY = Math.max(1, deskHeight - height)

        if (!state.positioned) {
          state.x = Math.random() * maxX
          state.y = Math.random() * maxY
          state.positioned = true
        } else {
          state.x = Math.min(deskWidth - width + 10, Math.max(-10, state.x))
          state.y = Math.min(deskHeight - height + 10, Math.max(-10, state.y))
        }

        applyTransform(tile, state)
      })
    }

    function cancelAnimation() {
      if (animationFrame.current !== null) {
        window.cancelAnimationFrame(animationFrame.current)
        animationFrame.current = null
      }
    }

    function scheduleAnimation() {
      if (
        animationFrame.current !== null ||
        prefersReducedMotion.current ||
        !isVisible.current ||
        document.hidden
      ) {
        return
      }

      animationFrame.current = window.requestAnimationFrame(animate)
    }

    function animate() {
      animationFrame.current = null
      if (!isVisible.current || document.hidden || prefersReducedMotion.current) return
      if (!deskWidth || !deskHeight) {
        scheduleAnimation()
        return
      }

      const { x: pointerX, y: pointerY } = pointer.current

      motionStates.current.forEach((state, index) => {
        const tile = tileRefs.current[index]
        if (!tile) return

        const width = tile.offsetWidth || 110
        const height = tile.offsetHeight || width
        const centerX = state.x + width / 2
        const centerY = state.y + height / 2
        const dx = centerX - pointerX
        const dy = centerY - pointerY
        const distance = Math.hypot(dx, dy)

        if (distance > 0 && distance < REPULSION_RADIUS) {
          const force = (1 - distance / REPULSION_RADIUS) * 2.6
          state.velocityX += (dx / distance) * force
          state.velocityY += (dy / distance) * force
          state.rotationVelocity += (dx > 0 ? 1 : -1) * force * 0.8
          state.scale = 1.15
        }

        const speed = Math.hypot(state.velocityX, state.velocityY)
        if (speed > state.base) {
          state.velocityX *= 0.965
          state.velocityY *= 0.965
        } else if (speed < state.base * 0.9) {
          state.velocityX *= 1.03
          state.velocityY *= 1.03
        }

        if (speed < 0.05) {
          const angle = Math.random() * Math.PI * 2
          state.velocityX = Math.cos(angle) * state.base
          state.velocityY = Math.sin(angle) * state.base
        }

        state.rotationVelocity *= 0.95
        if (Math.abs(state.rotationVelocity) < 0.15) {
          state.rotationVelocity = state.rotationVelocity < 0 ? -0.15 : 0.15
        }

        state.x += state.velocityX
        state.y += state.velocityY
        state.rotation += state.rotationVelocity
        state.scale += (1 - state.scale) * 0.08

        const maxX = deskWidth - width + 10
        const maxY = deskHeight - height + 10

        if (state.x < -10) {
          state.x = -10
          state.velocityX = Math.abs(state.velocityX)
        }
        if (state.x > maxX) {
          state.x = maxX
          state.velocityX = -Math.abs(state.velocityX)
        }
        if (state.y < -10) {
          state.y = -10
          state.velocityY = Math.abs(state.velocityY)
        }
        if (state.y > maxY) {
          state.y = maxY
          state.velocityY = -Math.abs(state.velocityY)
        }

        applyTransform(tile, state)
      })

      scheduleAnimation()
    }

    const updatePointer = (event: PointerEvent) => {
      if (prefersReducedMotion.current) return

      const bounds = grid.getBoundingClientRect()
      pointer.current = {
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top,
      }
      scheduleAnimation()
    }

    const handlePointerLeave = () => {
      pointer.current = { x: POINTER_OFFSCREEN, y: POINTER_OFFSCREEN }
      if (pointerResetTimeout.current !== null) {
        window.clearTimeout(pointerResetTimeout.current)
        pointerResetTimeout.current = null
      }
      scheduleAnimation()
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (prefersReducedMotion.current || (event.pointerType === 'mouse' && event.button !== 0)) return

      updatePointer(event)
      motionStates.current.forEach((state, index) => {
        const tile = tileRefs.current[index]
        if (!tile) return

        const width = tile.offsetWidth || 110
        const height = tile.offsetHeight || width
        const dx = state.x + width / 2 - pointer.current.x
        const dy = state.y + height / 2 - pointer.current.y
        const distance = Math.hypot(dx, dy) || 1
        const kick = Math.max(0, 1 - distance / CLICK_RADIUS) * 22

        state.velocityX += (dx / distance) * kick
        state.velocityY += (dy / distance) * kick
        state.rotationVelocity += (Math.random() - 0.5) * 20 * (kick / 22)
      })

      if (event.pointerType !== 'mouse') {
        if (pointerResetTimeout.current !== null) {
          window.clearTimeout(pointerResetTimeout.current)
        }
        pointerResetTimeout.current = window.setTimeout(() => {
          pointerResetTimeout.current = null
          handlePointerLeave()
        }, 120)
      }
    }

    const explodeStickers = () => {
      if (prefersReducedMotion.current) return

      motionStates.current.forEach((state) => {
        const angle = Math.random() * Math.PI * 2
        state.velocityX += Math.cos(angle) * 18
        state.velocityY += Math.sin(angle) * 18
        state.rotationVelocity += (Math.random() - 0.5) * 30
      })
      scheduleAnimation()
    }

    const handleVisibilityChange = () => {
      if (document.hidden) cancelAnimation()
      else scheduleAnimation()
    }

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      isVisible.current = entry.isIntersecting
      if (entry.isIntersecting) scheduleAnimation()
      else cancelAnimation()
    })

    syncLayout()
    intersectionObserver.observe(section)
    window.addEventListener('resize', syncLayout)
    section.addEventListener('pointermove', updatePointer)
    section.addEventListener('pointerleave', handlePointerLeave)
    section.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('rs-sticker-explode', explodeStickers)
    scheduleAnimation()

    return () => {
      intersectionObserver.disconnect()
      window.removeEventListener('resize', syncLayout)
      section.removeEventListener('pointermove', updatePointer)
      section.removeEventListener('pointerleave', handlePointerLeave)
      section.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('rs-sticker-explode', explodeStickers)
      if (pointerResetTimeout.current !== null) {
        window.clearTimeout(pointerResetTimeout.current)
        pointerResetTimeout.current = null
      }
      cancelAnimation()
    }
  }, [images])

  return (
    <div ref={gridRef} className={styles.stickerGrid} aria-hidden="true">
      {images.map((src, index) => (
        <figure
          className={styles.stickerTile}
          key={src}
          ref={(element) => {
            tileRefs.current[index] = element
          }}
        >
          <Image src={src} alt="" fill sizes="(max-width: 767px) 78px, 110px" />
          <figcaption className={styles.srOnly}>Sticker MEGACHIDO {index + 1}</figcaption>
        </figure>
      ))}
    </div>
  )
}
