export const defaultPlaylistId = 'PLnBnYNTQGz3K-kPmxIK0W6tT-lsZQLor0'

export function playlistIdFromUrl(value: string): string | null {
  try {
    const url = new URL(value.trim())
    if (url.protocol !== 'https:' || !['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be'].includes(url.hostname)) return null
    const id = url.searchParams.get('list')
    return id && /^[a-zA-Z0-9_-]{10,100}$/.test(id) ? id : null
  } catch {
    return null
  }
}

export function validLogoUrl(value: string): boolean {
  if (!value) return true
  if (value.startsWith('data:image/png;base64,')) {
    return value.length <= 210000 && /^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(value)
  }
  try {
    const url = new URL(value)
    return value.length <= 2048 && url.protocol === 'https:' && !url.username && !url.password
  } catch {
    return false
  }
}
