'use client'

import { useEffect, useRef, useState } from 'react'
import useSWR from 'swr'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { RodsquareScrambleText } from './rodsquare-scramble-text'
import { RodsquareVideosExtras } from './rodsquare-videos-extras'
import styles from './rodsquare-videos.module.css'

const PLAYLIST_ID = 'PLnBnYNTQGz3IOOzLMBYLnk1KORCAkWAXF'
const PLAYLIST_URL = `https://www.youtube.com/playlist?list=${PLAYLIST_ID}`
const YOUTUBE_API_URL = 'https://www.youtube.com/iframe_api'

const PLAYER_STATE = { ENDED: 0, PLAYING: 1, PAUSED: 2, CUED: 5 } as const

type VideoStatus = 'loading' | 'ready' | 'playing' | 'paused' | 'ended' | 'error'

const statusLabels: Record<VideoStatus, string> = {
  loading: 'CARGANDO...',
  ready: 'LISTA',
  playing: 'REPRODUCIENDO',
  paused: 'EN PAUSA',
  ended: 'TERMINÓ',
  error: 'NO DISPONIBLE',
}

const statusByPlayerState: Partial<Record<number, VideoStatus>> = {
  [PLAYER_STATE.ENDED]: 'ended',
  [PLAYER_STATE.PLAYING]: 'playing',
  [PLAYER_STATE.PAUSED]: 'paused',
  [PLAYER_STATE.CUED]: 'ready',
}

type YouTubePlayer = {
  getPlaylist: () => string[] | undefined
  getPlaylistIndex: () => number
  getVideoData: () => { video_id?: string; title?: string }
  playVideoAt: (index: number) => void
  previousVideo: () => void
  nextVideo: () => void
  destroy: () => void
}

type YouTubePlayerEvent = { target: YouTubePlayer; data: number }

type YouTubeWindow = Window & {
  YT?: {
    Player: new (
      element: HTMLElement,
      options: {
        playerVars: { listType: 'playlist'; list: string; rel: number; playsinline: number }
        events: {
          onReady: (event: YouTubePlayerEvent) => void
          onStateChange: (event: YouTubePlayerEvent) => void
          onError: () => void
        }
      },
    ) => YouTubePlayer
  }
  onYouTubeIframeAPIReady?: () => void
}

type VideoTitles = Record<string, string>

let youtubeApiPromise: Promise<void> | undefined

function createYouTubeApiPromise() {
  return new Promise<void>((resolve, reject) => {
    const youtubeWindow = window as YouTubeWindow
    const previousCallback = youtubeWindow.onYouTubeIframeAPIReady
    youtubeWindow.onYouTubeIframeAPIReady = () => {
      previousCallback?.()
      resolve()
    }
    if (document.querySelector(`script[src="${YOUTUBE_API_URL}"]`)) return
    const script = document.createElement('script')
    script.src = YOUTUBE_API_URL
    script.async = true
    script.onerror = () => {
      youtubeApiPromise = undefined
      reject(new Error('YouTube API unavailable'))
    }
    document.head.appendChild(script)
  })
}

function loadYouTubeApi() {
  if ((window as YouTubeWindow).YT?.Player) return Promise.resolve()
  if (!youtubeApiPromise) youtubeApiPromise = createYouTubeApiPromise()
  return youtubeApiPromise
}

async function fetchVideoTitles(joinedIds: string): Promise<VideoTitles> {
  const ids = joinedIds.split(',')
  const results = await Promise.all(
    ids.map(async (id) => {
      try {
        const watchUrl = `https://www.youtube.com/watch?v=${id}`
        const response = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watchUrl)}`)
        if (!response.ok) return null
        const data = (await response.json()) as { title?: string }
        return data.title ? ([id, data.title] as const) : null
      } catch {
        return null
      }
    }),
  )
  return Object.fromEntries(results.filter((entry) => entry !== null))
}

function videoLabel(titles: VideoTitles, id: string, index: number) {
  return titles[id] ?? `Video ${index + 1}`
}

export function RodsquareVideos() {
  const hostRef = useRef<HTMLDivElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<YouTubePlayer | null>(null)
  const [videoIds, setVideoIds] = useState<string[]>([])
  const [playerTitles, setPlayerTitles] = useState<VideoTitles>({})
  const [currentIndex, setCurrentIndex] = useState(0)
  const [status, setStatus] = useState<VideoStatus>('loading')
  const [cinemaMode, setCinemaMode] = useState(false)

  const { data: fetchedTitles } = useSWR(videoIds.length ? videoIds.join(',') : null, fetchVideoTitles, {
    revalidateOnFocus: false,
  })
  const titles: VideoTitles = { ...fetchedTitles, ...playerTitles }

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let cancelled = false
    const mount = document.createElement('div')
    host.appendChild(mount)

    function sync(target: YouTubePlayer) {
      setVideoIds(target.getPlaylist() ?? [])
      setCurrentIndex(target.getPlaylistIndex())
      setStatus((previous) => (previous === 'loading' ? 'ready' : previous))
      const { video_id: id, title } = target.getVideoData()
      if (id && title) setPlayerTitles((previous) => (previous[id] === title ? previous : { ...previous, [id]: title }))
    }

    void loadYouTubeApi()
      .then(() => {
        const YT = (window as YouTubeWindow).YT
        if (cancelled || !YT) return
        playerRef.current = new YT.Player(mount, {
          playerVars: { listType: 'playlist', list: PLAYLIST_ID, rel: 0, playsinline: 1 },
          events: {
            onReady: (event) => sync(event.target),
            onStateChange: (event) => {
              sync(event.target)
              const nextStatus = statusByPlayerState[event.data]
              if (nextStatus) setStatus(nextStatus)
            },
            onError: () => setStatus('error'),
          },
        })
      })
      .catch(() => {
        if (!cancelled) setStatus('error')
      })

    return () => {
      cancelled = true
      playerRef.current?.destroy()
      playerRef.current = null
      host.replaceChildren()
    }
  }, [])

  useEffect(() => {
    const strip = stripRef.current
    const active = strip?.children[currentIndex] as HTMLElement | undefined
    if (!strip || !active) return
    strip.scrollTo({ left: active.offsetLeft - (strip.clientWidth - active.offsetWidth) / 2, behavior: 'smooth' })
  }, [currentIndex])

  function scrollStrip(direction: 1 | -1) {
    const strip = stripRef.current
    strip?.scrollBy({ left: direction * strip.clientWidth * 0.8, behavior: 'smooth' })
  }

  function playRandomVideo() {
    const player = playerRef.current
    if (!player || videoIds.length === 0) return
    const otherIndexes = videoIds.map((_, index) => index).filter((index) => index !== currentIndex)
    const candidates = otherIndexes.length > 0 ? otherIndexes : [currentIndex]
    player.playVideoAt(candidates[Math.floor(Math.random() * candidates.length)])
  }

  const currentId = videoIds[currentIndex]
  const currentTitle = currentId ? (titles[currentId] ?? '') : ''
  const isEmpty = videoIds.length === 0 && status !== 'loading' && status !== 'error'
  return (
    <section className={`${styles.videos} ${cinemaMode ? styles.cinema : ''}`} id="videos" aria-labelledby="videos-title">
      <RodsquareVideosExtras videoIds={videoIds} />
      <div className={styles.hero}>
        {currentId && (
          <img className={styles.poster} src={`https://i.ytimg.com/vi/${currentId}/hqdefault.jpg`} alt="" />
        )}

        <div className={styles.heroInner}>
          <div className={styles.leftColumn}>
            <h2 id="videos-title" className={styles.title}>
              <RodsquareScrambleText text="+" delay={2200} interval={9800} />{' '}
        <RodsquareScrambleText text="Videos" className={styles.titleVideos} delay={2200} interval={9800} />{' '}
        <RodsquareScrambleText text="chidos" className={styles.titleChidos} delay={2200} interval={9800} />
            </h2>
            <a className={styles.channel} href={PLAYLIST_URL} target="_blank" rel="noopener noreferrer">
              <span className={styles.channelName}>youtube</span>
              <span className={styles.channelTag}>videos de internet</span>
            </a>

            <div className={styles.screen}>
              <div ref={hostRef} className={styles.playerHost} />
            </div>

            <div className={styles.actions}>
              <button
                type="button"
                className={`${styles.cta} ${styles.ctaPlaylist}`}
                onClick={playRandomVideo}
                disabled={videoIds.length === 0}
              >
                Aleatorio
              </button>
              <button
                type="button"
                className={`${styles.cta} ${styles.ctaCinema}`}
                aria-pressed={cinemaMode}
                onClick={() => setCinemaMode((previous) => !previous)}
              >
                Modo Cine
              </button>
            </div>

            <p className={`${styles.status} ${status === 'playing' ? styles.statusLive : ''}`} role="status" aria-live="polite">
              {statusLabels[status]}
            </p>
            {currentTitle && <p className={styles.nowPlaying}>{currentTitle}</p>}
          </div>

          <aside className={styles.playlist} aria-label="Lista de videos">
            <p className={styles.playlistBar}>playlist.txt ({videoIds.length})</p>
            <div className={styles.playlistBody}>
              {isEmpty ? (
                <p className={styles.empty}>Esta playlist no tiene videos públicos.</p>
              ) : (
                <ol className={styles.playlistItems}>
                  {videoIds.map((id, index) => (
                    <li key={`${id}-${index}`}>
                      <button type="button" aria-pressed={index === currentIndex} onClick={() => playerRef.current?.playVideoAt(index)}>
                        {index + 1}. {videoLabel(titles, id, index)}
                      </button>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </aside>
        </div>

        <button
          type="button"
          className={`${styles.arrow} ${styles.arrowPrev}`}
          aria-label="Video anterior"
          onClick={() => playerRef.current?.previousVideo()}
        >
          <ChevronLeft aria-hidden="true" size={26} />
        </button>
        <button
          type="button"
          className={`${styles.arrow} ${styles.arrowNext}`}
          aria-label="Video siguiente"
          onClick={() => playerRef.current?.nextVideo()}
        >
          <ChevronRight aria-hidden="true" size={26} />
        </button>
      </div>

      {videoIds.length > 0 && (
        <div className={styles.collection}>
          <div className={styles.collectionHeader}>
            <h3 className={styles.collectionTitle}>Todos los videos</h3>
            <div className={styles.stripControls}>
              <button type="button" className={styles.stripButton} aria-label="Ver videos anteriores" onClick={() => scrollStrip(-1)}>
                <ChevronLeft aria-hidden="true" size={20} />
              </button>
              <button type="button" className={styles.stripButton} aria-label="Ver más videos" onClick={() => scrollStrip(1)}>
                <ChevronRight aria-hidden="true" size={20} />
              </button>
            </div>
          </div>

          <div ref={stripRef} className={styles.strip}>
            {videoIds.map((id, index) => (
              <button
                key={`${id}-${index}`}
                type="button"
                className={styles.thumb}
                aria-pressed={index === currentIndex}
                onClick={() => playerRef.current?.playVideoAt(index)}
              >
                <img
                  className={styles.thumbImage}
                  src={`https://i.ytimg.com/vi/${id}/mqdefault.jpg`}
                  alt=""
                  width={320}
                  height={180}
                  loading="lazy"
                />
                <span className={styles.thumbDay}>#{index + 1}</span>
                <span className={styles.thumbName}>{videoLabel(titles, id, index)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
