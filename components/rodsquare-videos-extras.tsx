'use client'

import { useEffect, useState } from 'react'
import styles from './rodsquare-videos-extras.module.css'

const EMOTES = [
  '/images/videos-emote-0.gif',
  '/images/videos-emote-1.gif',
  '/images/videos-emote-2.gif',
  '/images/videos-emote-3.png',
  '/images/videos-emote-4.gif',
  '/images/videos-emote-5.png',
]
const FALLBACK_ART = [
  '/products/sticker-rodsquare-01.jpg',
  '/products/sticker-rodsquare-02.jpg',
  '/products/videos-chidos-300x300.png',
  '/products/sticker-rodsquare-04.jpg',
  '/products/sticker-rodsquare-05.jpg',
  '/products/sticker-rodsquare-06.jpg',
  '/products/sticker-rodsquare-07.jpg',
  '/products/videos-chidos-b-1-300x300.png',
  '/products/sticker-rodsquare-09.jpg',
  '/products/sticker-rodsquare-10.jpg',
]
const WORD = 'PLAYLIST'
const CHARACTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#'

export function RodsquareVideosExtras({ videoIds }: { videoIds: string[] }) {
  const [tiles, setTiles] = useState(WORD.split(''))
  const [month, setMonth] = useState('')

  useEffect(() => {
    setMonth(new Intl.DateTimeFormat('es', { month: 'long' }).format(new Date()).toUpperCase())
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let step = 0
    const timer = window.setInterval(() => {
      step += 1
      setTiles(WORD.split('').map((letter, index) => (
        step > 12 + index * 3 ? letter : CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)]
      )))
      if (step > 12 + WORD.length * 3) window.clearInterval(timer)
    }, 70)
    return () => window.clearInterval(timer)
  }, [])

  const art = videoIds.length > 0
    ? videoIds.slice(0, 10).map((id) => `https://i.ytimg.com/vi/${id}/default.jpg`)
    : FALLBACK_ART

  return (
    <div className={styles.extras}>
      <div className={styles.ticker} aria-hidden="true">
        <div className={styles.tickerTrack}>
          {[0, 1].map((copy) => (
            <div className={styles.tickerGroup} key={copy}>
              {EMOTES.map((src) => (
                <span className={styles.tickerItem} key={`${copy}-${src}`}>
                  <span>YOUTUBE.COM</span>
                  <img src={src} alt="" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className={styles.centerHead}>
        <div className={styles.art} aria-hidden="true">
          {art.slice(0, 5).map((src, index) => <img key={`${src}-${index}`} src={src} alt="" loading="lazy" />)}
        </div>
        <div className={styles.centerWord}>
          <h2 className={styles.flap} aria-label="Playlist">
            {tiles.map((letter, index) => <span className={styles.tile} aria-hidden="true" key={index}>{letter}</span>)}
          </h2>
          <p className={styles.stamp}>{videoIds.length > 0 ? `${videoIds.length} videos en la playlist` : 'VIDEOS DE INTERNET'}</p>
        </div>
        <div className={styles.art} aria-hidden="true">
          {art.slice(5, 10).map((src, index) => <img key={`${src}-${index}`} src={src} alt="" loading="lazy" />)}
        </div>
      </div>
      {month && (
        <h3 className={styles.month} aria-label={month}>
          {Array.from(month).map((letter, index) => <span aria-hidden="true" key={index} style={{ animationDelay: `${index * -0.17}s` }}>{letter}</span>)}
        </h3>
      )}
    </div>
  )
}
