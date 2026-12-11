'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import useSWRInfinite from 'swr/infinite'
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
  getVideoData: () => { video_id?: string; title?: string }
  loadVideoById: (videoId: string) => void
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

type PlaylistVideo = { id: string; title: string; available: boolean }
type PlaylistPage = { videos: PlaylistVideo[]; total: number; nextCursor: string | null }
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

async function fetchPlaylist(url: string): Promise<PlaylistPage> {
  const response = await fetch(url)
  if (!response.ok) throw new Error('No se pudo cargar la playlist')
  return response.json()
}

function videoLabel(titles: VideoTitles, id: string, index: number) {
  return titles[id] ?? `Video ${index + 1}`
}

const DESKTOP_QUERY = '(min-width: 721px)'

function subscribeToDesktop(onChange: () => void) {
  const query = window.matchMedia(DESKTOP_QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function getDesktopSnapshot() {
  return window.matchMedia(DESKTOP_QUERY).matches
}

export function RodsquareVideos() {
  const isDesktop = useSyncExternalStore(subscribeToDesktop, getDesktopSnapshot, () => false)
  const hostRef = useRef<HTMLDivElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<YouTubePlayer | null>(null)
  const [playerTitles, setPlayerTitles] = useState<VideoTitles>({})
  const [currentIndex, setCurrentIndex] = useState(0)
  const [status, setStatus] = useState<VideoStatus>('loading')
  const [cinemaMode, setCinemaMode] = useState(false)
  const [playerVideoId, setPlayerVideoId] = useState<string>()
  const videosRef = useRef<PlaylistVideo[]>([])
  const currentIndexRef = useRef(0)

  const { data, error, size, setSize, isValidating, mutate } = useSWRInfinite<PlaylistPage>(
    (index, previous) => index === 0 ? '/api/playlist' : previous?.nextCursor ? `/api/playlist?cursor=${encodeURIComponent(previous.nextCursor)}` : null,
    fetchPlaylist,
    { revalidateOnFocus: false, revalidateFirstPage: false, shouldRetryOnError: false },
  )
  const videos = data?.flatMap((page) => page.videos) ?? []
  const videoIds = videos.map((video) => video.id)
  const titles: VideoTitles = { ...Object.fromEntries(videos.map((video) => [video.id, video.title])), ...playerTitles }
  const total = data?.[0]?.total
  const hasMore = Boolean(data?.[data.length - 1]?.nextCursor)
  const isLoadingMore = isValidating && size > (data?.length ?? 0)
  videosRef.current = videos
  currentIndexRef.current = currentIndex

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let cancelled = false
    const mount = document.createElement('div')
    host.appendChild(mount)

    function sync(target: YouTubePlayer) {
      setStatus((previous) => (previous === 'loading' ? 'ready' : previous))
      const { video_id: id, title } = target.getVideoData()
      if (id) setPlayerVideoId(id)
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
              if (event.data === PLAYER_STATE.ENDED) {
                const nextIndex = videosRef.current.findIndex((video, index) => index > currentIndexRef.current && video.available)
                if (nextIndex !== -1) {
                  currentIndexRef.current = nextIndex
                  setCurrentIndex(nextIndex)
                  event.target.loadVideoById(videosRef.current[nextIndex].id)
                }
              }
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

  function playVideo(index: number) {
    const video = videos[index]
    if (!video?.available || !playerRef.current) return
    currentIndexRef.current = index
    setCurrentIndex(index)
    playerRef.current.loadVideoById(video.id)
  }

  function playAdjacentVideo(direction: 1 | -1) {
    for (let index = currentIndex + direction; index >= 0 && index < videos.length; index += direction) {
      if (videos[index].available) {
        playVideo(index)
        return
      }
    }
  }

  function playRandomVideo() {
    const candidates = videos.map((video, index) => video.available && index !== currentIndex ? index : -1).filter((index) => index >= 0)
    if (candidates.length > 0) playVideo(candidates[Math.floor(Math.random() * candidates.length)])
  }

  const currentId = videoIds[currentIndex]
  const heroVideoId = playerVideoId ?? currentId
  const currentTitle = currentId ? (titles[currentId] ?? '') : ''
  const isEmpty = Boolean(data && videoIds.length === 0)
  return (
    <section className={`${styles.videos} ${cinemaMode ? styles.cinema : ''}`} id="videos" aria-labelledby="videos-title">
      <RodsquareVideosExtras videoIds={videoIds} total={total} />
      <div className={styles.hero}>
        {heroVideoId && (
          <>
            <img className={styles.poster} src={`https://i.ytimg.com/vi/${heroVideoId}/hqdefault.jpg`} alt="" />
            {isDesktop && (
              <div className={styles.backdrop} aria-hidden="true">
                <iframe
                  className={styles.backdropFrame}
                  src={`https://www.youtube-nocookie.com/embed/${heroVideoId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${heroVideoId}&playsinline=1&rel=0&modestbranding=1&disablekb=1`}
                  title="Fondo de video"
                  tabIndex={-1}
                  allow="autoplay; encrypted-media"
                />
              </div>
            )}
          </>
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
            <p className={styles.playlistBar}>playlist.txt ({videoIds.length}{total ? ` de ${total}` : ''})</p>
            <div className={styles.playlistBody}>
              {!data && !error && <p className={styles.empty}>Cargando playlist...</p>}
              {isEmpty && <p className={styles.empty}>Esta playlist no tiene videos públicos.</p>}
              <ol className={styles.playlistItems}>
                {videos.map((video, index) => (
                  <li key={`${video.id}-${index}`}>
                    <button type="button" disabled={!video.available} aria-pressed={index === currentIndex} onClick={() => playVideo(index)}>
                      {index + 1}. {videoLabel(titles, video.id, index)}
                    </button>
                  </li>
                ))}
              </ol>
              {error && <p className={styles.playlistMessage} role="alert">No se pudieron cargar más videos. Intenta de nuevo.</p>}
              {error ? (
                <button type="button" className={styles.playlistMore} onClick={() => void mutate()}>Reintentar</button>
              ) : hasMore ? (
                <button type="button" className={styles.playlistMore} disabled={isLoadingMore} onClick={() => void setSize(size + 1)}>
                  {isLoadingMore ? 'Cargando...' : 'Cargar más videos'}
                </button>
              ) : null}
            </div>
          </aside>
        </div>

        <button
          type="button"
          className={`${styles.arrow} ${styles.arrowPrev}`}
          aria-label="Video anterior"
          onClick={() => playAdjacentVideo(-1)}
        >
          <ChevronLeft aria-hidden="true" size={26} />
        </button>
        <button
          type="button"
          className={`${styles.arrow} ${styles.arrowNext}`}
          aria-label="Video siguiente"
          onClick={() => playAdjacentVideo(1)}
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
                disabled={!videos[index].available}
                onClick={() => playVideo(index)}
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
