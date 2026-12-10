import type { Metadata } from 'next'
import { RodsquareVideosPage } from '@/components/rodsquare-videos-page'

export const metadata: Metadata = {
  title: 'Videos chidos | MEGACHIDO',
  description: 'Todos los videos de la playlist de Rodsquare, con reproductor y lista completa.',
}

export default function Page() {
  return <RodsquareVideosPage />
}
