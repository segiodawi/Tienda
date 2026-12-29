'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { GameScreenshot } from '@/lib/games'
import styles from './rodsquare-game-page.module.css'

export function RodsquareGameGallery({ title, screenshots }: { title: string; screenshots: GameScreenshot[] }) {
  const [active, setActive] = useState<number | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (active !== null && !dialog.open) dialog.showModal()
    if (active === null && dialog.open) dialog.close()
  }, [active])

  const step = (direction: 1 | -1) => {
    setActive((current) => {
      if (current === null) return current
      return (current + direction + screenshots.length) % screenshots.length
    })
  }

  const current = active === null ? null : screenshots[active]

  return (
    <section className={styles.gallery} aria-labelledby="capturas-title">
      <h2 id="capturas-title" className={styles.sectionTitle}>
        Capturas
      </h2>

      <ul className={styles.shots}>
        {screenshots.map((shot, index) => (
          <li key={shot.src}>
            <button
              type="button"
              className={styles.shot}
              onClick={() => setActive(index)}
              aria-label={`Ampliar captura ${index + 1} de ${screenshots.length}`}
            >
              <Image src={shot.src} alt={shot.alt} width={1600} height={900} sizes="(min-width: 900px) 33vw, 50vw" className={styles.shotImage} />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        className={styles.lightbox}
        aria-label={`Capturas de ${title}`}
        onClose={() => setActive(null)}
        onCancel={(event) => {
          event.preventDefault()
          setActive(null)
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') step(1)
          if (event.key === 'ArrowLeft') step(-1)
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) setActive(null)
        }}
      >
        {current && active !== null && (
          <figure className={styles.lightboxInner}>
            <Image
              src={current.src}
              alt={current.alt}
              width={1600}
              height={900}
              sizes="(min-width: 1220px) 1180px, 100vw"
              className={styles.lightboxImage}
            />
            <figcaption className={styles.lightboxBar}>
              <button type="button" className={styles.lightboxNav} onClick={() => step(-1)} aria-label="Captura anterior">
                <ChevronLeft aria-hidden="true" />
              </button>
              <span className={styles.lightboxCount}>
                Captura {active + 1} / {screenshots.length} · {current.alt}
              </span>
              <button type="button" className={styles.lightboxNav} onClick={() => step(1)} aria-label="Captura siguiente">
                <ChevronRight aria-hidden="true" />
              </button>
              <button type="button" className={styles.lightboxClose} onClick={() => setActive(null)} aria-label="Cerrar captura">
                <X aria-hidden="true" />
              </button>
            </figcaption>
          </figure>
        )}
      </dialog>
    </section>
  )
}
