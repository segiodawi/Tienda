'use client'

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react'
import { Radio, Volume2, VolumeX, X } from 'lucide-react'
import styles from './rodsquare-radio.module.css'
import { RandomFmPlayer } from './random-fm-player'
import { RadioSettings, type RadioPreferences } from './radio-settings'
import { defaultPlaylistId } from '@/lib/radio'
import useSWR from 'swr'

const stations = [
  { name: 'Groove Salad', genre: 'DOWNTEMPO', image: '/images/radio-groovesalad.png', stream: 'groovesalad' },
  { name: 'Underground 80s', genre: 'SYNTH / NEW WAVE', image: '/images/radio-u80s.png', stream: 'u80s' },
  { name: 'Vaporwaves', genre: 'VAPORWAVE', image: '/images/radio-vaporwaves.jpg', stream: 'vaporwaves' },
  { name: 'Indie Pop Rocks!', genre: 'INDIE / POP', image: '/images/radio-indiepop.jpg', stream: 'indiepop' },
  { name: 'Secret Agent', genre: 'LOUNGE / SPY', image: '/images/radio-secretagent.jpg', stream: 'secretagent' },
  { name: 'Beat Blender', genre: 'HOUSE / CHILL', image: '/images/radio-beatblender.png', stream: 'beatblender' },
  { name: 'Space Station Soma', genre: 'ELECTRÓNICA', image: '/images/radio-spacestation.jpg', stream: 'spacestation' },
  { name: 'Heavyweight Reggae', genre: 'REGGAE / SKA', image: '/images/radio-reggae.png', stream: 'reggae' },
  { name: 'The Trip', genre: 'HOUSE / TRANCE', image: '/images/radio-thetrip.jpg', stream: 'thetrip' },
  { name: 'Metal Detector', genre: 'METAL', image: '/images/radio-metal.png', stream: 'metal' },
  { name: 'Tu Radio', genre: 'PLAYLIST DE YOUTUBE', image: '/images/radio-random-fm.png', stream: 'random-fm', youtube: true },
] as const

const defaultPreferences: RadioPreferences = { playlistId: defaultPlaylistId, logoUrl: '' }

type RadioStatus = 'off' | 'connecting' | 'playing' | 'error'

export function RodsquareRadio() {
  const { data, mutate, error: preferencesError } = useSWR<RadioPreferences>('/api/radio', async (url: string) => {
    const response = await fetch(url)
    if (!response.ok) throw new Error('No se pudieron cargar tus ajustes')
    return response.json()
  }, { revalidateOnFocus: false })
  const preferences = data ?? defaultPreferences
  const playlistUrl = `https://www.youtube.com/playlist?list=${encodeURIComponent(preferences.playlistId)}`
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState<number | null>(null)
  const [current, setCurrent] = useState<number | null>(null)
  const [status, setStatus] = useState<RadioStatus>('off')
  const [volume, setVolume] = useState(0.5)
  const audioRef = useRef<HTMLAudioElement>(null)
  const discRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const selectedRef = useRef<number | null>(null)
  const currentRef = useRef<number | null>(null)
  const holdRef = useRef<'key' | 'pointer' | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const suppressClickRef = useRef(false)
  const playbackAttemptRef = useRef(0)

  const mark = useCallback((index: number | null) => {
    selectedRef.current = index
    setSelected(index)
  }, [])

  const showWheel = useCallback(() => {
    mark(currentRef.current)
    setOpen(true)
  }, [mark])

  const closeWheel = useCallback(() => {
    holdRef.current = null
    setOpen(false)
    triggerRef.current?.focus()
  }, [])

  const tune = useCallback((index: number | null) => {
    const audio = audioRef.current
    if (!audio) return
    const attempt = ++playbackAttemptRef.current
    audio.pause()
    audio.removeAttribute('src')
    audio.load()
    if (index === null) {
      currentRef.current = null
      setCurrent(null)
      setStatus('off')
    } else {
      currentRef.current = index
      setCurrent(index)
      setStatus('connecting')
      if (!('youtube' in stations[index])) {
        audio.src = `https://ice6.somafm.com/${stations[index].stream}-128-mp3`
        audio.volume = volume
        audio.load()
        void audio.play().catch(() => { if (playbackAttemptRef.current === attempt) setStatus('error') })
      }
    }
    closeWheel()
  }, [closeWheel, volume])

  const pointAt = useCallback((x: number, y: number) => {
    const bounds = discRef.current?.getBoundingClientRect()
    if (!bounds) return
    const dx = x - (bounds.left + bounds.width / 2)
    const dy = y - (bounds.top + bounds.height / 2)
    if (Math.hypot(dx, dy) < bounds.width * 0.16) {
      mark(null)
      return
    }
    const angle = (Math.atan2(dy, dx) + Math.PI / 2 + Math.PI * 2) % (Math.PI * 2)
    mark(Math.round(angle / (Math.PI * 2 / stations.length)) % stations.length)
  }, [mark])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null
      const typing = target?.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName ?? '')
      if (event.key.toLowerCase() === 'q' && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey && !typing && !open) {
        event.preventDefault()
        holdRef.current = 'key'
        showWheel()
      }
      if (!open) return
      if (event.key === 'Escape') {
        event.preventDefault()
        closeWheel()
      } else if (!typing && ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(event.key)) {
        event.preventDefault()
        const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1
        mark(selectedRef.current === null ? (step === 1 ? 0 : stations.length - 1) : (selectedRef.current + step + stations.length) % stations.length)
      } else if (event.key === 'Enter' && holdRef.current === 'key') {
        event.preventDefault()
        tune(selectedRef.current)
      } else if (event.key === 'Tab' && dialogRef.current) {
        const controls = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('button, input, a[href]')).filter((el) => !el.hasAttribute('disabled'))
        const first = controls[0]
        const last = controls[controls.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
      }
    }
    function onKeyUp(event: KeyboardEvent) {
      if (event.key.toLowerCase() === 'q' && holdRef.current === 'key') tune(selectedRef.current)
    }
    function onPointerMove(event: PointerEvent) {
      if (holdRef.current && open) pointAt(event.clientX, event.clientY)
    }
    function onPointerUp(event: PointerEvent) {
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = null
      if (holdRef.current === 'pointer') {
        pointAt(event.clientX, event.clientY)
        suppressClickRef.current = true
        tune(selectedRef.current)
      }
    }
    function onPointerCancel() {
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = null
      if (holdRef.current === 'pointer') closeWheel()
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerCancel)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerCancel)
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [open, showWheel, closeWheel, mark, pointAt, tune])

  useEffect(() => {
    if (open) closeRef.current?.focus()
  }, [open])

  function handleTriggerPointerDown(event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.pointerType === 'mouse' || open) return
    suppressClickRef.current = false
    timerRef.current = setTimeout(() => {
      holdRef.current = 'pointer'
      showWheel()
    }, 300)
  }

  const selectedStation = selected === null ? null : stations[selected]
  const isYouTube = current !== null && 'youtube' in stations[current]
  const statusText = isYouTube ? 'YOUTUBE' : status === 'connecting' ? 'CONECTANDO' : status === 'playing' ? 'EN VIVO' : status === 'error' ? 'SIN SEÑAL' : 'APAGADA'

  return (
    <>
      <audio ref={audioRef} preload="none" onPlaying={() => setStatus('playing')} onError={() => { if (currentRef.current !== null && !('youtube' in stations[currentRef.current])) setStatus('error') }} />
      {isYouTube && (
        <section className={styles.youtubePlayer} aria-label="Reproductor Tu Radio">
          <div className={styles.youtubeHeader}><strong>TU RADIO</strong><div className={styles.youtubeActions}><button type="button" aria-expanded={settingsOpen} onClick={() => setSettingsOpen(!settingsOpen)}>{settingsOpen ? 'CERRAR' : 'PERSONALIZAR'}</button><a href={playlistUrl} target="_blank" rel="noopener noreferrer">YOUTUBE ↗</a></div></div>
          {settingsOpen ? (preferencesError ? <p role="alert">No pudimos cargar tus ajustes. Recarga la página para intentarlo de nuevo.</p> : data ? <RadioSettings preferences={preferences} onSaved={(value) => { void mutate(value, false) }} /> : <p>CARGANDO AJUSTES...</p>) : <RandomFmPlayer playlistId={preferences.playlistId} />}
        </section>
      )}
      <div className={styles.player}>
        <button
          ref={triggerRef}
          type="button"
          className={styles.trigger}
          aria-label={`Abrir radio. ${current === null ? 'Radio apagada' : stations[current].name}`}
          aria-expanded={open}
          aria-haspopup="dialog"
          onPointerDown={handleTriggerPointerDown}
          onClick={() => {
            if (suppressClickRef.current) { suppressClickRef.current = false; return }
            if (open) closeWheel()
            else showWheel()
          }}
        >
          <Radio aria-hidden="true" size={20} />
          <span className={styles.playerText}><strong>RADIO CHIDA</strong><span>{current === null ? 'SINTONIZA AQUÍ' : `${statusText} / ${stations[current].name}`}</span></span>
          <span className={styles.keyHint} aria-hidden="true">Q</span>
        </button>
        {current !== null && <button className={styles.stop} type="button" aria-label="Apagar radio" onClick={() => tune(null)}><VolumeX size={18} aria-hidden="true" /></button>}
      </div>
      <span className={styles.srOnly} role="status" aria-live="polite">{current === null ? 'Radio apagada' : `${stations[current].name}: ${statusText}`}</span>
      {open && (
        <div className={styles.overlay} onClick={(event) => { if (event.target === event.currentTarget) closeWheel() }}>
          <div ref={dialogRef} className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="radio-title" aria-describedby="radio-help">
            <header className={styles.heading}>
              <div><span className={styles.eyebrow}>MEGACHIDO / ON AIR</span><h2 id="radio-title">RADIO CHIDA<span>.</span></h2></div>
              <button ref={closeRef} className={styles.close} type="button" onClick={closeWheel} aria-label="Cerrar radio"><X size={21} aria-hidden="true" /></button>
            </header>
            <p id="radio-help" className={styles.help}>ELIGE UNA ESTACIÓN <span>/</span> MANTÉN Q Y APUNTA</p>
            <div ref={discRef} className={styles.disc} onMouseMove={(event) => { if (holdRef.current === 'key') pointAt(event.clientX, event.clientY) }}>
              <div className={styles.center}>
                <strong>{selectedStation ? selectedStation.name : 'RADIO APAGADA'}</strong>
                <span>{selectedStation ? selectedStation.genre : 'ELIGE UNA ESTACIÓN'}</span>
                <button type="button" onClick={() => tune(null)}>APAGAR RADIO</button>
              </div>
              {stations.map((station, index) => {
                const angle = (index / stations.length) * Math.PI * 2 - Math.PI / 2
                const position = { '--x': `${50 + Math.cos(angle) * 39}%`, '--y': `${50 + Math.sin(angle) * 39}%` } as CSSProperties
                return <button key={station.stream} type="button" className={`${styles.station} ${selected === index ? styles.stationSelected : ''}`} style={position} onMouseEnter={() => mark(index)} onFocus={() => mark(index)} onClick={() => tune(index)} aria-label={`Sintonizar ${station.name}`}><img src={'youtube' in station && preferences.logoUrl ? preferences.logoUrl : station.image} alt="" width={120} height={120} onError={(event) => { event.currentTarget.src = station.image }} /></button>
              })}
            </div>
            <div className={styles.footer}>
              {isYouTube ? <span>VOLUMEN EN EL REPRODUCTOR DE YOUTUBE</span> : <div className={styles.volume}><Volume2 size={17} aria-hidden="true" /><label htmlFor="radio-volume">VOLUMEN</label><input id="radio-volume" type="range" min="0" max="1" step="0.05" value={volume} onChange={(event) => { const value = Number(event.target.value); setVolume(value); if (audioRef.current) audioRef.current.volume = value }} /></div>}
              <a href="https://somafm.com/" target="_blank" rel="noopener noreferrer">SEÑAL: SOMAFM ↗</a>
            </div>
            {status === 'error' && <p className={styles.error} role="alert">No se pudo conectar. Prueba otra estación.</p>}
          </div>
        </div>
      )}
    </>
  )
}
