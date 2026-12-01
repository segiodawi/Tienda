'use client'

import styles from './rodsquare-store.module.css'

export function RodsquareStickerAlertButton() {
  return (
    <button
      type="button"
      className={styles.stickerNoteAction}
      onClick={(event) => {
        event.stopPropagation()
        window.dispatchEvent(new Event('rs-sticker-explode'))
      }}
    >
      Aceptar
    </button>
  )
}
