'use client'

import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react'
import { RodsquareScrambleText } from './rodsquare-scramble-text'
import { formatBob, productUrl, type StoreProduct } from '@/lib/products'
import styles from './rodsquare-store.module.css'

type RodsquareProductCardProps = {
  product: StoreProduct
  priority?: boolean
  scrambleIndex?: number
  glowIndex?: number
}

export function RodsquareProductCard({
  product,
  priority = false,
  scrambleIndex = 0,
  glowIndex = scrambleIndex,
}: RodsquareProductCardProps) {
  const href = productUrl(product.slug)
  const cardRef = useRef<HTMLElement | null>(null)
  const [isRevealed, setIsRevealed] = useState<boolean | null>(null)
  const [isClicking, setIsClicking] = useState(false)
  const triggerScreenJolt = () => {
    const root = document.documentElement
    root.dataset.rsJolt = 'false'
    void root.offsetWidth
    root.dataset.rsJolt = 'true'
    window.setTimeout(() => delete root.dataset.rsJolt, 280)
  }
  const cardStyle = {
    '--gt': '4s',
    '--gd': `${glowIndex * 0.4}s`,
    '--badge-delay': `${scrambleIndex * 0.18}s`,
    '--reveal-delay': `${(scrambleIndex % 4) * 80}ms`,
  } as CSSProperties

  useEffect(() => {
    const card = cardRef.current
    if (!card) return

    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    ) {
      setIsRevealed(true)
      return
    }

    const bounds = card.getBoundingClientRect()
    if (bounds.top < window.innerHeight && bounds.bottom > 0) {
      setIsRevealed(true)
      return
    }

    setIsRevealed(false)
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        setIsRevealed(true)
        observer.disconnect()
      },
      { rootMargin: '0px 0px -4% 0px', threshold: 0.12 },
    )

    observer.observe(card)
    return () => observer.disconnect()
  }, [])

  const handleCardPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (
      event.pointerType !== 'mouse' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }

    const bounds = event.currentTarget.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return

    const x = (event.clientX - bounds.left) / bounds.width - 0.5
    const y = (event.clientY - bounds.top) / bounds.height - 0.5

    event.currentTarget.style.setProperty('--card-tilt-x', `${(-y * 12).toFixed(2)}deg`)
    event.currentTarget.style.setProperty('--card-tilt-y', `${(x * 14).toFixed(2)}deg`)
  }

  const resetCardTilt = (event: ReactPointerEvent<HTMLElement>) => {
    event.currentTarget.style.removeProperty('--card-tilt-x')
    event.currentTarget.style.removeProperty('--card-tilt-y')
  }

  const handleVisualPointerMove = (event: ReactPointerEvent<HTMLAnchorElement>) => {
    if (
      event.pointerType !== 'mouse' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }

    const bounds = event.currentTarget.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return

    const scanX = Math.max(0, Math.min(100, ((event.clientX - bounds.left) / bounds.width) * 100))
    const scanY = Math.max(0, Math.min(100, ((event.clientY - bounds.top) / bounds.height) * 100))
    event.currentTarget.dataset.mouseHover = 'true'
    event.currentTarget.style.setProperty('--scan-x', `${scanX}%`)
    event.currentTarget.style.setProperty('--scan-y', `${scanY}%`)
  }

  const resetVisualPointer = (event: ReactPointerEvent<HTMLAnchorElement>) => {
    delete event.currentTarget.dataset.mouseHover
    event.currentTarget.style.removeProperty('--scan-x')
    event.currentTarget.style.removeProperty('--scan-y')
  }

  return (
    <article
      ref={cardRef}
      className={`${styles.productCard} ${isClicking ? styles.productCardClick : ''}`}
      data-revealed={isRevealed === null ? undefined : String(isRevealed)}
      style={cardStyle}
      onPointerMove={handleCardPointerMove}
      onPointerLeave={resetCardTilt}
    >
      <a
        className={`${styles.productVisual} ${styles.rsFlip}`}
        data-shirt-color={product.shirtColor}
        href={href}
        target="_blank"
        rel="noreferrer"
        aria-label={`Ver ${product.name} en MEGACHIDO; se abre en una nueva pestaña`}
        onClick={() => {
          triggerScreenJolt()
          setIsClicking(true)
          window.setTimeout(() => setIsClicking(false), 520)
        }}
        onPointerMove={handleVisualPointerMove}
        onPointerLeave={resetVisualPointer}
      >
        <span className={styles.productImageFrame}>
          <span className={styles.productFlipInner}>
            <Image
              className={`${styles.productImage} ${styles.productImageFront}`}
              src={product.frontImage}
              alt={`${product.name}, vista frontal`}
              width={300}
              height={300}
              sizes="(max-width: 460px) 45vw, (max-width: 760px) 46vw, (max-width: 1100px) 30vw, 22vw"
              preload={priority}
            />
            <Image
              className={`${styles.productImage} ${styles.productImageBack}`}
              src={product.backImage}
              alt=""
              aria-hidden="true"
              width={300}
              height={300}
              sizes="(max-width: 460px) 45vw, (max-width: 760px) 46vw, (max-width: 1100px) 30vw, 22vw"
            />
          </span>
          <span className={styles.productVhsBand} aria-hidden="true" />
        </span>
        <div className={styles.productSticker}>
          <Image
            src={product.stickerImage}
            alt=""
            aria-hidden="true"
            width={30}
            height={30}
          />
          <b>+ Stickers</b>
        </div>
      </a>

      <div className={styles.productDetails}>
        <div className={styles.productTitleRow}>
          <div>
            <h3 className={styles.productName}>
              <RodsquareScrambleText
                className={`${styles.productGlitchText} ${styles.neon}`}
                delay={900 + scrambleIndex * 320}
                interval={8800 + scrambleIndex * 620}
                text={product.name}
              />
            </h3>
            <p className={styles.productType}>Polera oversize 20.1</p>
          </div>
            <div className={styles.priceStack}>
              <p className={styles.productPrice}>{formatBob(product.price)}</p>
              <span className={styles.transferPrice}>10% OFF con transferencia</span>
              <strong className={styles.transferAmount}>{formatBob(product.price * 0.9)}</strong>
            </div>
        </div>
        <a
          className={styles.productAction}
          href={href}
          target="_blank"
          rel="noreferrer"
        >
          <span>Seleccionar opciones</span>
          <ArrowUpRight aria-hidden="true" className={styles.actionIcon} />
          <span className={styles.srOnly}> para {product.name}; se abre en una nueva pestaña</span>
        </a>
      </div>

    </article>
  )
}
