'use client'

import Image from 'next/image'
import { ArrowUpRight, Star } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { formatBob, productUrl, type StoreProduct } from '@/lib/products'
import { RodsquareScrambleText } from './rodsquare-scramble-text'
import styles from './rodsquare-store.module.css'

type RodsquareFeaturedProductProps = {
  product: StoreProduct
}

export function RodsquareFeaturedProduct({ product }: RodsquareFeaturedProductProps) {
  const href = productUrl(product.slug)
  const cardRef = useRef<HTMLElement | null>(null)
  const [isRevealed, setIsRevealed] = useState<boolean | null>(null)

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
      { rootMargin: '0px 0px -4% 0px', threshold: 0.08 },
    )

    observer.observe(card)
    return () => observer.disconnect()
  }, [])

  return (
    <article
      ref={cardRef}
      className={`${styles.productCard} ${styles.productCardFeatured}`}
      data-revealed={isRevealed === null ? undefined : String(isRevealed)}
    >
      <p className={styles.featuredBadge}>
        <Star aria-hidden="true" className={styles.featuredBadgeIcon} fill="currentColor" />
        Destacada
      </p>

      <a
        className={`${styles.productVisual} ${styles.featuredVisual} ${styles.rsFlip}`}
        data-shirt-color={product.shirtColor}
        href={href}
        target="_blank"
        rel="noreferrer"
        aria-label={`Ver ${product.name} en MEGACHIDO; se abre en una nueva pestaña`}
      >
        <span className={styles.productImageFrame}>
          <span className={styles.productFlipInner}>
            <Image
              className={`${styles.productImage} ${styles.productImageFront}`}
              src={product.backImage}
              alt={`${product.name}, vista trasera`}
              width={300}
              height={300}
              sizes="(max-width: 760px) 94vw, (max-width: 1100px) 58vw, 36vw"
              preload
            />
            <Image
              className={`${styles.productImage} ${styles.productImageBack}`}
              src={product.frontImage}
              alt=""
              aria-hidden="true"
              width={300}
              height={300}
              sizes="(max-width: 760px) 94vw, (max-width: 1100px) 58vw, 36vw"
            />
          </span>
        </span>
        <span className={styles.productSticker}>
          <Image src={product.stickerImage} alt="" aria-hidden="true" width={30} height={30} />
          <b>+ Stickers</b>
        </span>
      </a>

      <div className={styles.featuredDetails}>
        <div className={styles.featuredTitleRow}>
          <h3 className={styles.featuredName}>
            <RodsquareScrambleText
              className={`${styles.productGlitchText} ${styles.neon}`}
              delay={700}
              interval={9200}
              text={product.name}
            />
          </h3>
          <p className={styles.featuredPrice}>{formatBob(product.price)}</p>
        </div>
        <p className={styles.featuredTransfer}>
          <span>10% OFF con transferencia</span>
          <strong className={styles.featuredTransferAmount}>{formatBob(product.price * 0.9)}</strong>
        </p>
        <a
          className={`${styles.productAction} ${styles.featuredAction}`}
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
