'use client'

import { useEffect, useState } from 'react'

const DESKTOP_QUERY = '(min-width: 761px)'
const DEFAULT_SOURCE = 'https://rodsquare.online/wp-content/uploads/2026/05/Videos-Chidos-21.mp4'
const POSTER = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-UdvBYEkexmPAhkEdr3AX4lS6FBaEFG.png'

type RodsquareHeroVideoProps = {
  className: string
  source?: string
  vhsOnly?: boolean
}

// Mounts the video only on wider screens so phones never download the mp4.
export function RodsquareHeroVideo({ className, source = DEFAULT_SOURCE, vhsOnly = false }: RodsquareHeroVideoProps) {
  const [canPlay, setCanPlay] = useState(false)

  useEffect(() => {
    const query = window.matchMedia(DESKTOP_QUERY)
    const root = document.documentElement
    const update = () => setCanPlay(query.matches && !(vhsOnly && root.dataset.theme === 'vice'))
    const observer = new MutationObserver(update)
    if (vhsOnly) observer.observe(root, { attributeFilter: ['data-theme'] })
    update()
    query.addEventListener('change', update)
    return () => {
      observer.disconnect()
      query.removeEventListener('change', update)
    }
  }, [vhsOnly])

  if (!canPlay) return null

  return (
    <video className={className} autoPlay muted loop playsInline preload="metadata" poster={POSTER} aria-hidden="true">
      <source src={source} type="video/mp4" />
    </video>
  )
}
