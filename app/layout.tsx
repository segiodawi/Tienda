import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'
import { RodsquareThemeToggle } from '@/components/rodsquare-theme-toggle'
import { RodsquareRadio } from '@/components/rodsquare-radio'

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
    <html lang="es" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `
          try {
            if (localStorage.getItem('rs-theme') === 'vice') document.documentElement.dataset.theme = 'vice'
          } catch {}
        ` }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Bungee&family=VT323&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased">
        {children}
        <RodsquareThemeToggle />
        <RodsquareRadio />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
