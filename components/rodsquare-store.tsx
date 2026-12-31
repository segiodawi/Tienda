import Image from 'next/image'
import { ArrowUpRight, Menu, TriangleAlert } from 'lucide-react'
import { featuredProductSlug, giftStickerImages, products } from '@/lib/products'
import { RodsquareCursor } from './rodsquare-cursor'
import { RodsquareNoiseCanvas } from './rodsquare-noise-canvas'
import { RodsquareScrollEffects } from './rodsquare-scroll-effects'
import { RodsquareProductCard } from './rodsquare-product-card'
import { RodsquareFeaturedProduct } from './rodsquare-featured-product'
import { RodsquareScrambleText } from './rodsquare-scramble-text'
import { RodsquareStickerGrid } from './rodsquare-sticker-grid'
import { RodsquareStickerAlertButton } from './rodsquare-sticker-alert-button'
import { RodsquareSpotlight } from './rodsquare-spotlight'
import { CartLink } from './cart-link'
import { RodsquareHeroVideo } from './rodsquare-hero-video'
import styles from './rodsquare-store.module.css'

const spotlightSlugs = [
  'videos-chidos',
  'smile-dog',
  'go-to-sleep',
  'the-maze',
  'windows',
  'videos-chidos-negra',
  'tiburon',
]

const tickerMessages = [
  'Stickers de regalo con cada polera',
  'Poleras oversize 20.1',
  'MEGACHIDO',
]

type SiteHeaderProps = {
  currentPage?: 'store' | 'customizer' | 'videos' | 'games' | 'cart'
}

function MenuIcon({ icon }: { icon: 'shirt' | 'sticker' | 'video' | 'games' }) {
  return (
    <svg
      className={styles.menuPixelIcon}
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {icon === 'shirt' && (
        <>
          <path fill="#47e7ef" d="M2 1h2v1h4V1h2v1h1v1h1v3h-2V5H9v6H3V5H2v1H0V3h1V2h1z" />
          <path fill="#391543" d="M3 10h6v1H3zM4 2h4v1H4z" />
          <path className={styles.pixelAccent} fill="#ff74cd" d="M5 4h2v1h1v1H7v1H5V6H4V5h1z" />
        </>
      )}
      {icon === 'sticker' && (
        <>
          <path fill="#ffb387" d="M2 0h8v1h1v1h1v6h-2v2H8v2H2v-1H1v-1H0V2h1V1h1z" />
          <path fill="#ffffff" d="M8 8h4v1h-2v1H9v2H8z" />
          <g className={styles.pixelAccent}>
            <path fill="#391543" d="M3 3h1v2H3zM7 3h1v2H7z" />
            <path fill="#391543" d="M2 6h2v1h3V6h2v1H8v1H3V7H2z" />
          </g>
        </>
      )}
      {icon === 'video' && (
        <>
          <path fill="#ff74cd" d="M1 1h10v1h1v8h-1v1H1v-1H0V2h1z" />
          <path fill="#391543" d="M1 2h10v7H1z" />
          <path fill="#47e7ef" d="M1 10h10v1H1z" />
          <path className={styles.pixelAccent} fill="#ffffff" d="M4 3h1v1h2v1h2v1H7v1H5v1H4z" />
        </>
      )}
      {icon === 'games' && (
        <>
          <g className={styles.juegosPalo}>
            <path fill="#b56cff" d="M4 0h4v4H4z" />
            <path fill="#ffffff" d="M5 1h1v1H5z" />
            <path fill="#47e7ef" d="M5 4h2v1H5z" />
          </g>
          <path fill="#ffffff" d="M5 5h2v2H5zM1 7h10v4H1zM0 9h12v3H0z" />
          <path fill="#b56cff" d="M1 10h10v1H1z" />
          <path fill="#ff74cd" d="M8 8h2v1H8z" />
        </>
      )}
    </svg>
  )
}

export function SiteHeader({ currentPage = 'store' }: SiteHeaderProps) {
  const leftLinks = (
    <>
      <a href="/#tienda" aria-current={currentPage === 'store' ? 'page' : undefined}>
        Tienda
      </a>
      <a className={styles.pixelLink} href="/personalizar/" aria-current={currentPage === 'customizer' ? 'page' : undefined}>
        <MenuIcon icon="shirt" />
        Personalizar
      </a>
      <a className={styles.pixelLink} href="/juegos" aria-current={currentPage === 'games' ? 'page' : undefined}>
        <MenuIcon icon="games" />
        Juegos
      </a>
    </>
  )
  const rightLinks = (
    <>
      <a className={styles.pixelLink} href="/#sticker-title">
        <MenuIcon icon="sticker" />
        Stickers
      </a>
      <a className={styles.pixelLink} href="/videos" aria-current={currentPage === 'videos' ? 'page' : undefined}>
        <MenuIcon icon="video" />
        Videos chidos
      </a>
      <CartLink current={currentPage === 'cart'} />
    </>
  )

  return (
    <>
      <RodsquareScrollEffects />
      <header className={styles.header} data-site-header>
        <nav
          className={`${styles.desktopNav} ${styles.desktopNavLeft}`}
          aria-label="Navegación principal, Tienda, Personalizar y Juegos"
        >
          {leftLinks}
        </nav>

        <a className={styles.logo} href="/#inicio" aria-label="MEGACHIDO, volver al inicio">
          <Image src="/megachido-logo.png" alt="MEGACHIDO" width={300} height={65} className={styles.logoImage} />
        </a>

        <nav
          className={`${styles.desktopNav} ${styles.desktopNavRight}`}
          aria-label="Navegación principal, Stickers, Videos chidos y Carrito"
        >
          {rightLinks}
        </nav>

        <details className={styles.mobileMenu}>
          <summary className={styles.menuTrigger} aria-label="Abrir menú">
            <Menu aria-hidden="true" className={styles.menuIcon} />
            <span className={styles.srOnly}>Menú</span>
          </summary>
          <nav className={styles.mobileNavLinks} aria-label="Navegación principal">
            {leftLinks}
            {rightLinks}
          </nav>
        </details>
      </header>
    </>
  )
}

function Marquee({ items, tone }: { items: string[]; tone: 'ink' | 'red' }) {
  return (
    <div className={`${styles.marquee} ${tone === 'red' ? styles.marqueeRed : styles.marqueeInk}`} aria-hidden="true">
      <div className={styles.marqueeTrack}>
        {[0, 1].map((copy) => (
          <div className={styles.marqueeGroup} key={copy}>
            {items.map((item, index) => (
              <span className={styles.marqueeToken} key={`${copy}-${index}`}>
                {item}
                <span className={styles.marqueeMarker} aria-hidden="true" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export function StickerGiftSection() {
  return (
    <section className={styles.stickerSection} aria-labelledby="sticker-title">
      <div className={styles.stickerSectionHeader}>
              <h2 id="sticker-title">
          <RodsquareScrambleText text="+ Stickers de regalo" delay={1800} interval={9200} />
        </h2>
        <aside
          className={styles.stickerNote}
          role="dialog"
          aria-label="Stickers de regalo incluidos"
        >
          <div className={styles.stickerWindowBar}>
            <span>megachido.exe</span>
            <span aria-hidden="true">×</span>
          </div>
          <div className={styles.stickerNoteBody}>
            <TriangleAlert aria-hidden="true" className={styles.warningIcon} />
            <p>
              Cada polera viene con <strong>stickers de regalo.</strong>
            </p>
          </div>
          <RodsquareStickerAlertButton />
        </aside>
      </div>
      <div className={styles.stickerWall}>
        <RodsquareStickerGrid images={giftStickerImages} />
      </div>
    </section>
  )
}

export function SiteFooter() {
  return (
    <footer className={styles.footer} id="contacto">
      <a className={styles.footerLogo} href="/#inicio" aria-label="MEGACHIDO, volver al inicio">
        <Image src="/megachido-logo.png" alt="MEGACHIDO" width={300} height={65} className={styles.logoImage} />
      </a>
      <p className={styles.footerCaption}>Poleras oversize 20.1</p>
      <a className={styles.footerContact} href="mailto:contacto@megachido.com">
        Contacto <ArrowUpRight aria-hidden="true" className={styles.actionIcon} />
      </a>
      <span className={styles.footerCopyright}>© 2026 MEGACHIDO</span>
    </footer>
  )
}

export function RodsquareProductEffects() {
  return (
    <>
      <div className={styles.crtOverlay} aria-hidden="true">
        <RodsquareNoiseCanvas className={styles.crtNoise} />
        <span className={styles.crtAberration} />
        <span className={styles.crtTracking} />
      </div>
      <RodsquareCursor />
    </>
  )
}

export function RodsquareStore() {
  const spotlightProducts = spotlightSlugs.flatMap((slug) => {
    const product = products.find((item) => item.slug === slug)
    return product ? [product] : []
  })
  const featuredProduct = products.find((product) => product.slug === featuredProductSlug) ?? products[0]
  const catalogProducts = products.filter((product) => product.slug !== featuredProduct.slug)

  return (
    <div className={styles.storefront}>
      <a className={styles.skipLink} href="#contenido">
        Saltar al contenido
      </a>
      <SiteHeader />

      <main id="contenido">
        <section className={styles.hero} id="inicio" aria-labelledby="hero-title">
          <RodsquareHeroVideo className={styles.heroVideo} vhsOnly />
          <div className={styles.heroTexture} aria-hidden="true" />
          <div className={styles.heroFloaters} aria-hidden="true">
            {products.slice(0, 8).map((product, index) => (
              <Image
                key={product.slug}
                src={product.frontImage}
                alt=""
                width={300}
                height={300}
                style={{ '--floater-delay': `${index * -2.8}s`, '--floater-duration': `${18 + (index % 4) * 4}s` } as React.CSSProperties}
              />
            ))}
          </div>
          <h1 className={styles.heroTitle} id="hero-title">
            <span className={styles.vhsHeading}>
              <RodsquareScrambleText text="POLERAS OVERSIZE" delay={1200} interval={7600} />
            </span>
            <span className={styles.viceHeading}>Poleras Oversize</span>
            <span className={styles.heroEdition}>20.1</span>
          </h1>
        </section>

        <div className={styles.marquees}>
          <p className={styles.srOnly}>
            Diseños disponibles: {products.map((product) => product.name).join(', ')}.
          </p>
          <Marquee items={products.map((product) => product.name)} tone="ink" />
          <Marquee items={tickerMessages} tone="red" />
        </div>

        <section className={styles.catalog} id="tienda" aria-labelledby="catalog-title">
          <h2 className={styles.srOnly} id="catalog-title">
            Poleras oversize 20.1
          </h2>
          <div className={styles.catalogFloaters} aria-hidden="true">
            {Array.from({ length: 14 }, (_, index) => {
              const product = products[index % products.length]
              return (
                <Image
                  key={`catalog-floater-${product.slug}-${index}`}
                  src={product.frontImage}
                  alt=""
                  width={220}
                  height={260}
                  className={styles.catalogFloater}
                  style={{
                    '--floater-left': `${6 + ((index * 17) % 88)}%`,
                    '--floater-size': `${60 + ((index * 29) % 121)}px`,
                    '--floater-duration': `${18 + ((index * 7) % 23)}s`,
                    '--floater-delay': `${-((index * 3.7) % 31)}s`,
                  } as React.CSSProperties}
                />
              )
            })}
          </div>
          <div className={styles.productGrid}>
            <RodsquareFeaturedProduct product={featuredProduct} />
            <div className={styles.catalogProducts}>
              {catalogProducts.map((product, index) => (
                <RodsquareProductCard
                  key={product.slug}
                  product={product}
                  priority={index < 3}
                  scrambleIndex={index}
                  glowIndex={catalogProducts
                    .slice(0, index)
                    .filter((previousProduct) => previousProduct.shirtColor === 'black').length}
                />
              ))}
            </div>
          </div>
        </section>

        <StickerGiftSection />

        <section className={styles.spotlightStack} aria-label="Diseños destacados">
          {spotlightProducts.map((product, index) => (
            <RodsquareSpotlight product={product} index={index} key={product.slug} />
          ))}
        </section>
      </main>

      <SiteFooter />
      <RodsquareProductEffects />
    </div>
  )
}
