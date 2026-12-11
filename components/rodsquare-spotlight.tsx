'use client'

import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { formatBob, productUrl, type StoreProduct } from '@/lib/products'
import { RodsquareScrambleText } from './rodsquare-scramble-text'
import styles from './rodsquare-store.module.css'

type RodsquareSpotlightProps = {
  product: StoreProduct
  index: number
}

export function RodsquareSpotlight({ product, index }: RodsquareSpotlightProps) {
  const sectionRef = useRef<HTMLElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const reverse = index % 2 === 1
  const titleId = `spotlight-title-${index}`
  const spotlightStyle = {
    '--spotlight-glitch-delay': `${index * -0.37}s`,
    '--spotlight-spin-delay': `${index * -0.74}s`,
    '--spotlight-float-delay': `${index * -0.43}s`,
  } as CSSProperties

  useEffect(() => {
    const section = sectionRef.current
    const video = videoRef.current
    const source = product.backgroundVideo
    if (!section || !video || !source) return

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const desktopPreference = window.matchMedia('(min-width: 768px)')
    let isNearViewport = false
    let hasSource = false
    let lastRecoveryAt = 0

    const playVideo = () => {
      if (!isNearViewport || document.hidden || motionPreference.matches || !desktopPreference.matches) return

      if (!hasSource) {
        video.src = source
        video.load()
        hasSource = true
      }

      void video.play().catch(() => {})
    }

    const handleIntersection = ([entry]: IntersectionObserverEntry[]) => {
      isNearViewport = entry.isIntersecting
      if (isNearViewport) playVideo()
      else video.pause()
    }

    const handleVisibilityChange = () => {
      if (document.hidden) video.pause()
      else playVideo()
    }

    const handleStalled = () => {
      if (!isNearViewport || document.hidden || motionPreference.matches) return

      const now = Date.now()
      if (now - lastRecoveryAt < 8000) return
      lastRecoveryAt = now

      const resumeAt = video.currentTime
      video.load()
      video.addEventListener(
        'loadedmetadata',
        () => {
          if (resumeAt > 0 && Number.isFinite(video.duration) && resumeAt < video.duration) {
            video.currentTime = resumeAt
          }
          void video.play().catch(() => {})
        },
        { once: true },
      )
    }

    const handleMotionPreferenceChange = (event: MediaQueryListEvent) => {
      if (event.matches) video.pause()
      else playVideo()
    }

    const observer = new IntersectionObserver(handleIntersection, {
      rootMargin: '80px 0px',
      threshold: 0.01,
    })

    observer.observe(section)
    video.addEventListener('stalled', handleStalled)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    motionPreference.addEventListener('change', handleMotionPreferenceChange)

    return () => {
      observer.disconnect()
      video.removeEventListener('stalled', handleStalled)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      motionPreference.removeEventListener('change', handleMotionPreferenceChange)
      video.pause()
    }
  }, [product.backgroundVideo])

  return (
    <section
      ref={sectionRef}
      className={`${styles.spotlight} ${reverse ? styles.spotlightReverse : ''}`}
      aria-labelledby={titleId}
      style={spotlightStyle}
    >
      <video
        ref={videoRef}
        className={styles.spotlightVideo}
        autoPlay
        muted
        loop
        playsInline
        preload="none"
        poster={product.frontImage}
        aria-hidden="true"
        tabIndex={-1}
      />
      <div className={styles.spotlightBackdrop} aria-hidden="true">
        <Image src={product.frontImage} alt="" fill sizes="100vw" />
      </div>
      <div className={styles.spotlightWash} aria-hidden="true" />
      <div className={styles.spotlightVignette} aria-hidden="true" />
      <div className={styles.spotlightInner}>
        <div className={styles.spotlightCopy}>
          <p className={styles.spotlightIndex}>
            ROD SQUARE / {String(index + 1).padStart(2, '0')}
          </p>
          <h2 id={titleId} className={styles.spotlightTitle}>
            <RodsquareScrambleText
              className={styles.productGlitchText}
              delay={1200 + index * 320}
              interval={7000 + index * 350}
              text={product.name}
            />
          </h2>
          <div className={styles.spotlightMeta}>
            <span>Polera oversize 20.1</span>
            <strong>{formatBob(product.price)}</strong>
          </div>
          <a className={styles.spotlightAction} href={productUrl(product.slug)} target="_blank" rel="noreferrer">
            Seleccionar opciones
            <ArrowUpRight aria-hidden="true" className={styles.actionIcon} />
            <span className={styles.srOnly}> para {product.name}; se abre en una nueva pestaña</span>
          </a>
        </div>
        <div className={styles.spotlightArtwork}>
          <div className={styles.spotlightArtworkFloat}>
            <div className={styles.spotlightArtworkSpin}>
              <Image
                className={styles.spotlightShirtImage}
                src={product.frontImage}
                alt={`Polera ${product.name}, vista frontal`}
                width={600}
                height={600}
                sizes="(max-width: 760px) 80vw, 42vw"
              />
              <Image
                className={`${styles.spotlightShirtImage} ${styles.spotlightShirtBack}`}
                src={product.backImage}
                alt=""
                aria-hidden="true"
                width={600}
                height={600}
                sizes="(max-width: 760px) 80vw, 42vw"
              />
            </div>
          </div>
          <span className={styles.artworkMark} aria-hidden="true">
            RS / 20.1
          </span>
        </div>
      </div>
      <span className={styles.spotlightScanline} aria-hidden="true" />
    </section>
  )
}
