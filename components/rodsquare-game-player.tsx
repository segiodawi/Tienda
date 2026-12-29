'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ExternalLink, Maximize, Minimize, Play, RotateCcw, X } from 'lucide-react'
import type { Game } from '@/lib/games'
import styles from './rodsquare-game-page.module.css'

export function RodsquareGamePlayer({ game }: { game: Game }) {
  const [playing, setPlaying] = useState(false)
  const [runId, setRunId] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    const handleChange = () => setIsFullscreen(document.fullscreenElement === stageRef.current)
    document.addEventListener('fullscreenchange', handleChange)
    return () => document.removeEventListener('fullscreenchange', handleChange)
  }, [])

  const start = () => {
    setRunId((current) => current + 1)
    setPlaying(true)
  }

  const toggleFullscreen = () => {
    const stage = stageRef.current
    if (!stage) return
    if (document.fullscreenElement) {
      void document.exitFullscreen()
    } else {
      void stage.requestFullscreen?.().catch(() => {})
    }
  }

  return (
    <section className={styles.player} aria-label={`Reproductor de ${game.title}`}>
      <div ref={stageRef} className={styles.stage} data-playing={playing}>
        {playing ? (
          <iframe
            key={runId}
            ref={iframeRef}
            className={styles.frame}
            src={game.playSrc}
            title={`${game.title}, juego`}
            allow="autoplay; fullscreen; gamepad; clipboard-write"
            allowFullScreen
            onLoad={() => iframeRef.current?.focus()}
          />
        ) : (
          <>
            <Image
              src={game.backdrop}
              alt=""
              fill
              priority
              sizes="(min-width: 1220px) 1180px, 100vw"
              className={styles.posterArt}
            />
            <div className={styles.posterShade} aria-hidden="true" />
            <div className={styles.posterContent}>
              <p className={styles.posterKicker}>
                {game.genre} · {game.players} · {game.duration}
              </p>
              <button type="button" className={styles.bigPlay} onClick={start}>
                <Play aria-hidden="true" className={styles.bigPlayIcon} />
                <span>Jugar</span>
              </button>
              <p className={styles.posterHint}>Se carga acá mismo. Mejor con auriculares y a oscuras.</p>
            </div>
          </>
        )}
      </div>

      <div className={styles.bar}>
        <p className={styles.status} data-playing={playing}>
          <span className={styles.statusDot} aria-hidden="true" />
          {playing ? 'En curso' : 'Listo para jugar'}
        </p>

        <div className={styles.barActions}>
          {playing && (
            <button type="button" className={styles.barButton} onClick={start}>
              <RotateCcw aria-hidden="true" className={styles.barIcon} />
              Reiniciar
            </button>
          )}
          <button type="button" className={styles.barButton} onClick={toggleFullscreen}>
            {isFullscreen ? (
              <Minimize aria-hidden="true" className={styles.barIcon} />
            ) : (
              <Maximize aria-hidden="true" className={styles.barIcon} />
            )}
            {isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
          </button>
          <a className={`${styles.barButton} ${styles.barButtonPrimary}`} href={game.playSrc} target="_blank" rel="noopener">
            <ExternalLink aria-hidden="true" className={styles.barIcon} />
            Abrir aparte
          </a>
          {playing && (
            <button type="button" className={styles.barButton} onClick={() => setPlaying(false)}>
              <X aria-hidden="true" className={styles.barIcon} />
              Salir
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
