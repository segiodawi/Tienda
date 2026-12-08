'use client'

import { useEffect, useRef } from 'react'

type YouTubePlayer = {
  setShuffle: (shuffle: boolean) => void
  setLoop: (loop: boolean) => void
  getPlaylist: () => string[] | undefined
  getPlayerState: () => number
  playVideoAt: (index: number) => void
  destroy: () => void
}

type YouTubePlayerEvent = { target: YouTubePlayer; data: number }

type YouTubeWindow = Window & {
  YT?: { Player: new (element: HTMLIFrameElement, options: { events: { onStateChange: (event: YouTubePlayerEvent) => void; onReady: (event: YouTubePlayerEvent) => void } }) => YouTubePlayer }
  onYouTubeIframeAPIReady?: () => void
}

let youtubeApiPromise: Promise<void> | undefined

function loadYouTubeApi() {
  const youtubeWindow = window as YouTubeWindow
  if (youtubeWindow.YT?.Player) return Promise.resolve()
  if (!youtubeApiPromise) {
    youtubeApiPromise = new Promise<void>((resolve, reject) => {
      const previousCallback = youtubeWindow.onYouTubeIframeAPIReady
      youtubeWindow.onYouTubeIframeAPIReady = () => {
        previousCallback?.()
        resolve()
      }
      const script = document.createElement('script')
      script.src = 'https://www.youtube.com/iframe_api'
      script.async = true
      script.onerror = () => {
        youtubeApiPromise = undefined
        reject(new Error('YouTube API unavailable'))
      }
      document.head.appendChild(script)
    })
  }
  return youtubeApiPromise
}

export function RandomFmPlayer({ playlistId }: { playlistId: string }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    let cancelled = false
    let player: YouTubePlayer | undefined
    let shuffled = false
    const iframe = document.createElement('iframe')
    const params = new URLSearchParams({ list: playlistId, autoplay: '1', enablejsapi: '1', origin: window.location.origin })
    iframe.title = 'Playlist Tu Radio de YouTube'
    iframe.src = `https://www.youtube.com/embed/videoseries?${params}`
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
    iframe.referrerPolicy = 'strict-origin-when-cross-origin'
    iframe.allowFullscreen = true
    container.appendChild(iframe)

    void loadYouTubeApi().then(() => {
      if (cancelled || !(window as YouTubeWindow).YT?.Player) return
      const shufflePlayingPlaylist = (target: YouTubePlayer) => {
        if (shuffled) return
        const playlist = target.getPlaylist()
        if (!playlist?.length) return
        shuffled = true
        target.setShuffle(true)
        if (playlist.length > 1) target.playVideoAt(Math.floor(Math.random() * playlist.length))
      }
      player = new (window as YouTubeWindow).YT!.Player(iframe, {
        events: {
          onReady: (event) => {
            event.target.setLoop(true)
            if (event.target.getPlayerState() === 1) shufflePlayingPlaylist(event.target)
          },
          onStateChange: (event) => {
            if (event.data === 1) shufflePlayingPlaylist(event.target)
          },
        },
      })
    }).catch(() => {
      // Keep the native player usable if YouTube's API script cannot load.
    })

    return () => {
      cancelled = true
      player?.destroy()
      container.replaceChildren()
    }
  }, [playlistId])

  return <div ref={containerRef} />
}
