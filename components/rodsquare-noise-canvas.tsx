'use client'

import { useEffect, useRef } from 'react'

type RodsquareNoiseCanvasProps = {
  className?: string
}

export function RodsquareNoiseCanvas({ className }: RodsquareNoiseCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d', { alpha: true })
    if (!canvas || !context) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let noiseInterval = 0
    let imageData: ImageData | null = null

    const drawNoise = () => {
      const resolutionScale = window.innerWidth <= 720 ? 4 : 2
      const width = Math.max(1, Math.min(640, Math.ceil(window.innerWidth / resolutionScale)))
      const height = Math.max(1, Math.min(360, Math.ceil(window.innerHeight / resolutionScale)))

      if (canvas.width !== width || canvas.height !== height || !imageData) {
        canvas.width = width
        canvas.height = height
        imageData = context.createImageData(width, height)
      }

      const pixels = imageData.data
      for (let index = 0; index < pixels.length; index += 4) {
        const brightness = Math.floor(Math.random() * 256)
        pixels[index] = brightness
        pixels[index + 1] = brightness
        pixels[index + 2] = brightness
        pixels[index + 3] = 32 + Math.floor(Math.random() * 72)
      }

      context.putImageData(imageData, 0, 0)
    }

    const syncMotionPreference = (event: MediaQueryListEvent) => {
      window.clearInterval(noiseInterval)
      noiseInterval = event.matches ? 0 : window.setInterval(drawNoise, 120)
    }

    drawNoise()
    if (!reducedMotion.matches) noiseInterval = window.setInterval(drawNoise, 120)

    window.addEventListener('resize', drawNoise, { passive: true })
    reducedMotion.addEventListener('change', syncMotionPreference)

    return () => {
      window.clearInterval(noiseInterval)
      window.removeEventListener('resize', drawNoise)
      reducedMotion.removeEventListener('change', syncMotionPreference)
    }
  }, [])

  return <canvas id="rs-noise" ref={canvasRef} className={className} aria-hidden="true" />
}
