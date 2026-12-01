import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'MEGACHIDO | Tienda',
  description:
    'Poleras oversize 20.1 de MEGACHIDO. Explora los diseños y descubre los stickers de regalo incluidos con cada polera.',
  applicationName: 'MEGACHIDO',
  icons: {
    icon: '/products/Grupo-1.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#050505',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es">
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
