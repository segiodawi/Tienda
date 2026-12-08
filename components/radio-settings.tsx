'use client'

import { useState, type ChangeEvent, type FormEvent } from 'react'
import { playlistIdFromUrl, validLogoUrl } from '@/lib/radio'
import styles from './rodsquare-radio.module.css'

export type RadioPreferences = { playlistId: string; logoUrl: string }

export function RadioSettings({ preferences, onSaved }: { preferences: RadioPreferences; onSaved: (value: RadioPreferences) => void }) {
  const [playlistUrl, setPlaylistUrl] = useState(`https://www.youtube.com/playlist?list=${preferences.playlistId}`)
  const [logoUrl, setLogoUrl] = useState(preferences.logoUrl)
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [processing, setProcessing] = useState(false)

  async function selectLogo(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setMessage('Elige una imagen PNG, JPG o WebP de hasta 5 MB.')
      return
    }
    setProcessing(true)
    setMessage('')
    try {
      const image = await createImageBitmap(file)
      try {
        const scale = Math.min(1, 192 / Math.max(image.width, image.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(image.width * scale))
        canvas.height = Math.max(1, Math.round(image.height * scale))
        const context = canvas.getContext('2d')
        if (!context) throw new Error('No se pudo procesar la imagen.')
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        const logo = canvas.toDataURL('image/png')
        if (!validLogoUrl(logo)) throw new Error('No se pudo procesar la imagen.')
        setLogoUrl(logo)
      } finally { image.close() }
    } catch {
      setMessage('No se pudo abrir la imagen. Prueba con otro archivo.')
    } finally { setProcessing(false) }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!playlistIdFromUrl(playlistUrl) || !validLogoUrl(logoUrl.trim())) {
      setMessage('Pega un enlace de playlist de YouTube y una URL de imagen HTTPS válida.')
      return
    }
    setSaving(true)
    setMessage('')
    try {
      const response = await fetch('/api/radio', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ playlistUrl, logoUrl }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'No se pudo guardar.')
      onSaved(result)
      setMessage('Tu radio está lista.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo guardar.')
    } finally { setSaving(false) }
  }

  return <form className={styles.settings} onSubmit={save}>
    <label htmlFor="radio-playlist">PLAYLIST DE YOUTUBE</label>
    <input id="radio-playlist" type="url" required maxLength={2048} value={playlistUrl} onChange={(event) => setPlaylistUrl(event.target.value)} placeholder="https://www.youtube.com/playlist?list=..." />
    <label htmlFor="radio-logo-file">SUBIR TU LOGO <span>(OPCIONAL)</span></label>
    <input id="radio-logo-file" type="file" accept="image/png,image/jpeg,image/webp" onChange={selectLogo} disabled={processing || saving} />
    <label htmlFor="radio-logo">O USA UNA URL DE IMAGEN</label>
    <input id="radio-logo" type="url" maxLength={2048} value={logoUrl.startsWith('data:') ? '' : logoUrl} onChange={(event) => setLogoUrl(event.target.value)} placeholder="https://..." />
    {logoUrl && <div className={styles.logoPreview}><img src={logoUrl} alt="Vista previa de tu logo" /><span>VISTA PREVIA</span><button type="button" onClick={() => setLogoUrl('')}>QUITAR</button></div>}
    <p>Usa una playlist pública o no listada. Imagen PNG, JPG o WebP de hasta 5 MB, o un enlace HTTPS.</p>
    <button type="submit" disabled={saving || processing}>{saving ? 'GUARDANDO...' : processing ? 'PROCESANDO...' : 'GUARDAR MI RADIO'}</button>
    {message && <p role="status">{message}</p>}
  </form>
}
