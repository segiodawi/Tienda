'use client'

import { useEffect, useState } from 'react'
import styles from './rodsquare-store.module.css'

const SCRAMBLE_CHARACTERS = Array.from('!<>-_\\/[]{}=+*^?#01')

type RodsquareScrambleTextProps = {
  text: string
  className?: string
  delay?: number
  interval?: number
}

export function RodsquareScrambleText({
  text,
  className,
  delay = 1200,
  interval = 7600,
}: RodsquareScrambleTextProps) {
  const [displayText, setDisplayText] = useState(text)

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const characters = Array.from(text)
    let firstRun = 0
    let repeatRun = 0
    let scrambleRun = 0

    const clearTimers = () => {
      window.clearTimeout(firstRun)
      window.clearInterval(repeatRun)
      window.clearInterval(scrambleRun)
      firstRun = 0
      repeatRun = 0
      scrambleRun = 0
    }

    const scramble = () => {
      window.clearInterval(scrambleRun)
      let revealedCharacters = 0

      scrambleRun = window.setInterval(() => {
        const nextText = characters
          .map((character, index) => {
            if (character === ' ' || index < revealedCharacters) return character
            const randomIndex = Math.floor(Math.random() * SCRAMBLE_CHARACTERS.length)
            return SCRAMBLE_CHARACTERS[randomIndex]
          })
          .join('')

        setDisplayText(nextText)
        revealedCharacters += Math.max(1, characters.length / 12)

        if (revealedCharacters > characters.length) {
          window.clearInterval(scrambleRun)
          scrambleRun = 0
          setDisplayText(text)
        }
      }, 45)
    }

    const schedule = () => {
      clearTimers()
      setDisplayText(text)
      if (motionPreference.matches || document.documentElement.dataset.theme === 'vice') return

      firstRun = window.setTimeout(scramble, delay)
      repeatRun = window.setInterval(scramble, interval)
    }

    const observer = new MutationObserver(schedule)
    observer.observe(document.documentElement, { attributeFilter: ['data-theme'] })
    schedule()
    motionPreference.addEventListener('change', schedule)

    return () => {
      observer.disconnect()
      motionPreference.removeEventListener('change', schedule)
      clearTimers()
    }
  }, [text, delay, interval])

  const visualClassName = [styles.scrambleText, className].filter(Boolean).join(' ')

  return (
    <>
      <span className={visualClassName} data-text={displayText} aria-hidden="true">
        {displayText}
      </span>
      <span className={styles.srOnly}>{text}</span>
    </>
  )
}
