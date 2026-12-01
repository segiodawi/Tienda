import type { Metadata } from 'next'
import { RodsquareCustomizer } from '@/components/rodsquare-customizer'

export const metadata: Metadata = {
  title: 'Poleras personalizadas | MEGACHIDO',
  description:
    'Diseña tu polera MEGACHIDO, solicita una cotización y explora todos los diseños de la colección para marcar tus favoritos.',
}

export default function PersonalizarPage() {
  return <RodsquareCustomizer />
}
