import type { Metadata } from 'next'
import { RodsquareGamesPage } from '@/components/rodsquare-games-page'

export const metadata: Metadata = {
  title: 'Juegos | MEGACHIDO',
  description: 'Juegos propios de Rodsquare para jugar en el navegador, sin instalar nada. Terror, ciudad abierta y noches largas.',
}

export default function Page() {
  return <RodsquareGamesPage />
}
