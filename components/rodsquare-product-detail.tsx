'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { formatBob, products, type StoreProduct } from '@/lib/products'
import { useCart } from '@/lib/use-cart'
import { RodsquareProductCard } from './rodsquare-product-card'
import { RodsquareProductEffects, SiteFooter, SiteHeader, StickerGiftSection } from './rodsquare-store'
import styles from './rodsquare-store.module.css'
import p from './rodsquare-product-detail.module.css'

type RodsquareProductDetailProps = {
  product: StoreProduct
}

/* ---------------- Datos ---------------- */
const tickerMessages = ['Stickers de regalo con cada polera', 'Poleras oversize 20.1', 'MEGACHIDO']
const sizeOptions = ['M', 'L', 'XL', 'XXL'] // talles a la venta
const MEASURES: Record<string, [number, number]> = {
  S: [56, 73], M: [58, 75], L: [60, 78], XL: [63, 80], XXL: [65, 83], // [ancho, largo] en cm
}
const guideSizes = Object.keys(MEASURES)
const BASE = 'M' // talle de referencia (remera punteada)
const stickerSrc = (n: number) => `/products/sticker-rodsquare-${String(n).padStart(2, '0')}.jpg`

/* Dibuja la silueta según ancho y largo */
function shirtGeometry(width: number, length: number) {
  const hw = width * 1.5
  const hem = 30 + length * 2.4
  const f = (v: number) => v.toFixed(1)
  const r = [[19, 22], [hw * 0.95, 36], [hw + 40, 66], [hw + 34, 100], [hw, 112], [hw, hem]]
  let d = `M${f(150 - r[0][0])} ${r[0][1]} Q150 34 ${f(150 + r[0][0])} ${r[0][1]}`
  r.slice(1).forEach(([x, y]) => { d += ` L${f(150 + x)} ${f(y)}` })
  for (let i = r.length - 1; i > 0; i -= 1) d += ` L${f(150 - r[i][0])} ${f(r[i][1])}`
  return { path: `${d}Z`, hw, hem }
}

/* Número que sube/baja con animación */
function Count({ to }: { to: number }) {
  const [value, setValue] = useState(0)
  const current = useRef(0)
  useEffect(() => {
    const from = current.current
    const t0 = performance.now()
    let frame = 0
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 450)
      const v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)))
      current.current = v
      setValue(v)
      if (k < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [to])
  return <>{value}<em>cm</em></>
}

/* Ventana regalo.exe: stickers que se van cambiando girando */
function GiftWindow() {
  const [ids, setIds] = useState([11, 4, 1, 9])
  const [half, setHalf] = useState(-1)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => {
      if (document.hidden) return
      const slot = Math.floor(Math.random() * 4)
      setHalf(slot)
      window.setTimeout(() => {
        setIds((cur) => {
          let n = 0
          do { n = Math.floor(Math.random() * 12) + 1 } while (cur.includes(n))
          return cur.map((v, i) => (i === slot ? n : v))
        })
        setHalf(-1)
      }, 270)
    }, 1800)
    return () => window.clearInterval(timer)
  }, [])
  return (
    <div className={`${p.win} ${p.winGift}`}>
      <div className={p.winTitle}>regalo.exe<span>×</span></div>
      <div className={p.winBody}>
        <div className={p.stickers}>
          {ids.map((n, i) => (
            <span key={i}><img src={stickerSrc(n)} alt="" className={half === i ? p.half : ''} /></span>
          ))}
        </div>
        <div>Esta polera viene con <b>stickers de regalo</b>.</div>
      </div>
    </div>
  )
}

/* Ventana disponibles.exe: stock por talle (usa product.stock si existe: { M: 12, L: 5, ... }) */
function StockWindow({ stock, size }: { stock?: Record<string, number>; size: string }) {
  const total = stock ? Object.values(stock).reduce((a, b) => a + b, 0) : undefined
  const n = stock ? (size ? stock[size] : total) : undefined
  let body: ReactNode
  if (n === undefined) body = <span className={`${p.dispNum} ${p.dispTxtNum}`}>DISPONIBLE</span>
  else if (n <= 0) body = <span className={`${p.dispNum} ${p.dispTxtNum} ${p.dispRed}`}>SIN STOCK</span>
  else body = <><span className={p.dispNum}>{n}</span><span className={p.dispCap}>EN STOCK</span></>
  return (
    <div className={p.win}>
      <div className={p.winTitle}>disponibles.exe<span>×</span></div>
      <div className={p.winBody}>
        <div className={p.dispTxt}>
          <b>Disponibilidad</b>
          <span>{size ? `Talle ${size}` : 'Todos los talles'}</span>
        </div>
        <div className={p.dispBox}>{body}</div>
      </div>
    </div>
  )
}

export function RodsquareProductDetail({ product }: RodsquareProductDetailProps) {
  const [size, setSize] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [cartMessage, setCartMessage] = useState('')
  const [adding, setAdding] = useState(false)
  const { cart, error: cartError, update } = useCart()
  const [showGuide, setShowGuide] = useState(false)
  const [face, setFace] = useState(0)
  const [shaking, setShaking] = useState(false)
  const [anim, setAnim] = useState({ w: MEASURES[BASE][0], l: MEASURES[BASE][1] })
  const animRef = useRef({ w: MEASURES[BASE][0], l: MEASURES[BASE][1] })
  const cardRef = useRef<HTMLDivElement>(null)
  const spin = useRef({ ang: 0, spd: 45, hover: false, holdUntil: 0, turn: null as null | { t0: number; a0: number; delta: number; d: number } })

  const [width, length] = MEASURES[size] ?? MEASURES[BASE]
  const [baseW, baseL] = MEASURES[BASE]
  const stock = (product as StoreProduct & { stock?: Record<string, number> }).stock

  /* Remera 3D: gira sola, se frena con el mouse, vuelve a cada cara al tocar la miniatura */
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const s = spin.current
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
    let last = 0
    let frame = 0
    let lastFace = 0
    const tick = (ts: number) => {
      frame = requestAnimationFrame(tick)
      if (document.hidden) { last = ts; return }
      const dt = last ? Math.min((ts - last) / 1000, 0.05) : 0
      last = ts
      if (s.turn) {
        const k = Math.min((ts - s.turn.t0) / s.turn.d, 1)
        s.ang = s.turn.a0 + s.turn.delta * ease(k)
        if (k >= 1) { s.turn = null; s.holdUntil = ts + 1200; s.spd = 0 }
      } else if (ts > s.holdUntil && !reduce) {
        s.spd += ((s.hover ? 0 : 45) - s.spd) * Math.min(1, dt * 3)
        s.ang += s.spd * dt
      }
      if (cardRef.current) cardRef.current.style.transform = `rotateY(${s.ang.toFixed(2)}deg)`
      const a = ((s.ang % 360) + 360) % 360
      const f = a > 90 && a < 270 ? 1 : 0
      if (f !== lastFace) { lastFace = f; setFace(f) }
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  /* Parche de estática donde se hace click (como en la página de referencia) */
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const onDown = (e: PointerEvent) => {
      const el = document.createElement('div')
      el.className = p.clickStatic
      el.style.left = `${e.clientX}px`
      el.style.top = `${e.clientY}px`
      document.body.appendChild(el)
      window.setTimeout(() => el.remove(), 360)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [])

  const goTo = (i: 0 | 1) => {
    const s = spin.current
    const cur = ((s.ang % 360) + 360) % 360
    let delta = (i ? 180 : 0) - cur
    if (delta > 180) delta -= 360
    if (delta < -180) delta += 360
    s.turn = { t0: performance.now(), a0: s.ang, delta, d: 350 + Math.abs(delta) * 1.8 }
    setFace(i)
  }

  /* La remera de la guía cambia de forma con rebote al elegir talle */
  useEffect(() => {
    const [tw, tl] = MEASURES[size] ?? MEASURES[BASE]
    const from = { ...animRef.current }
    const t0 = performance.now()
    let frame = 0
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 520)
      const b = 1 - Math.pow(1 - k, 3) + Math.sin(k * Math.PI) * 0.06
      const next = k < 1 ? { w: from.w + (tw - from.w) * b, l: from.l + (tl - from.l) * b } : { w: tw, l: tl }
      animRef.current = next
      setAnim(next)
      if (k < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [size])

  const shirt = shirtGeometry(anim.w, anim.l)
  const ghost = shirtGeometry(baseW, baseL)
  const dl = length - baseL
  const dw = width - baseW
  const sign = (v: number) => (v > 0 ? '+' : '')

  return (
    <div className={styles.storefront}>
      <SiteHeader />
      <main className={p.page}>
        <section className={p.hero} aria-labelledby="product-title">
          <video
            className={p.video}
            autoPlay muted loop playsInline preload="metadata"
            poster="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-UdvBYEkexmPAhkEdr3AX4lS6FBaEFG.png"
            aria-hidden="true"
          >
            <source src={product.backgroundVideo ?? 'https://rodsquare.online/wp-content/uploads/2026/05/Videos-Chidos-21.mp4'} type="video/mp4" />
          </video>
          <div className={p.overlay} aria-hidden="true" />

          <div className={p.shell}>
            {/* ---------- Izquierda: galería ---------- */}
            <div className={p.visual} data-shirt-color={product.shirtColor}>
              <div
                className={`${p.spin} ${shaking ? p.shake : ''}`}
                role="button"
                tabIndex={0}
                aria-label="Sacudir producto"
                onClick={() => { setShaking(true); window.setTimeout(() => setShaking(false), 500) }}
                onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setShaking(true); window.setTimeout(() => setShaking(false), 500) } }}
                onMouseEnter={() => { spin.current.hover = true }}
                onMouseLeave={() => { spin.current.hover = false }}
              >
                <div className={p.card} ref={cardRef}>
                  <Image src={product.frontImage} alt={`${product.name}, vista frontal`} width={720} height={720} priority className={p.face} />
                  <Image src={product.backImage} alt={`${product.name}, vista trasera`} width={720} height={720} className={`${p.face} ${p.faceBack}`} />
                </div>
                <span className={p.scan} aria-hidden="true" />
              </div>
              <div className={p.thumbs} aria-label="Vistas de la polera">
                <button type="button" className={`${p.thumb} ${face === 0 ? p.thumbOn : ''}`} onClick={() => goTo(0)} aria-pressed={face === 0} aria-label="Ver frente">
                  <Image src={product.frontImage} alt="" width={110} height={110} />
                </button>
                <button type="button" className={`${p.thumb} ${face === 1 ? p.thumbOn : ''}`} onClick={() => goTo(1)} aria-pressed={face === 1} aria-label="Ver espalda">
                  <Image src={product.backImage} alt="" width={110} height={110} />
                </button>
              </div>
            </div>

            {/* ---------- Derecha: datos ---------- */}
            <div className={p.info}>
              <h1 id="product-title" className={p.title}>{product.name}</h1>

              <div className={p.priceBlock}>
                <p className={p.price}>{formatBob(product.price)}</p>
                <span className={p.tag}>10% OFF CON TRANSFERENCIA</span>
                <p className={`${p.price} ${p.discountedPrice}`}>{formatBob(product.price * 0.9)}</p>
              </div>

              <p className={p.desc}>
                Polera oversize premium de algodón peinado 20.1. Estampado en DTF de altísima calidad, con pigmentos hechos con precisión para lograr la mayor calidad de difuminado posible: miles de puntitos que funden el diseño con la tela, para que se vea integrado, liviano y súper colorido. El tamaño del estampado es más grande que el promedio y el acabado simula el de una polera vintage, con una calidad premium.
              </p>

              <fieldset className={p.sizes}>
                <legend>Talle</legend>
                <div className={p.sizeBtns}>
                  {sizeOptions.map((option) => (
                    <button key={option} type="button" aria-pressed={size === option} onClick={() => setSize(size === option ? '' : option)}>
                      {option}
                    </button>
                  ))}
                </div>
                {size && <button type="button" className={p.reset} onClick={() => setSize('')}>Limpiar</button>}
              </fieldset>

              <button
                className={p.guideBtn}
                type="button"
                aria-expanded={showGuide}
                aria-controls="size-guide"
                onClick={() => setShowGuide((v) => !v)}
              >
                <span aria-hidden="true">{showGuide ? '▼' : '▶'}</span>Guía de talles
              </button>

              <div className={`${p.guide} ${showGuide ? p.guideOpen : ''}`} id="size-guide" aria-hidden={!showGuide} inert={!showGuide}>
                <div className={p.guideInner}>
                  <div className={p.box}>
                    <div className={p.boxHead}>
                      <strong>Polera oversize premium 20.1</strong>
                      <span>medidas en cm</span>
                    </div>

                    <div className={p.tabs} role="tablist" aria-label="Talles">
                      {guideSizes.map((label) => (
                        <button
                          key={label}
                          type="button"
                          role="tab"
                          aria-selected={size === label}
                          className={sizeOptions.includes(label) ? '' : p.tabNa}
                          title={sizeOptions.includes(label) ? undefined : 'Sin stock en este modelo'}
                          onClick={() => setSize(label)}
                        >{label}</button>
                      ))}
                    </div>

                    <div className={p.main}>
                      <div className={p.diagram}>
                        <svg viewBox="0 0 300 282" role="img" aria-label="Diagrama de ancho y largo de la polera">
                          <path className={p.ghost} d={ghost.path} style={{ opacity: size && size !== BASE ? 1 : 0 }} />
                          <path className={p.outline} d={shirt.path} />
                          <line className={p.measure} x1={150 - shirt.hw} x2={150 + shirt.hw} y1="112" y2="112" />
                          <line className={p.measure} x1="118" x2="118" y1="22" y2={shirt.hem} />
                          <text className={p.svgText} x="172" y="132" textAnchor="middle">ANCHO</text>
                          <text className={p.svgText} transform={`translate(134 ${(22 + shirt.hem) / 2 + 18}) rotate(-90)`} textAnchor="middle">LARGO</text>
                        </svg>
                      </div>
                      <div className={p.numbers} aria-live="polite">
                        <div><small>ANCHO</small><strong><Count to={width} /></strong></div>
                        <div><small>LARGO</small><strong><Count to={length} /></strong></div>
                      </div>
                    </div>

                    <p className={p.compare}>
                      {!size || size === BASE
                        ? 'Talle de referencia'
                        : <>vs {BASE}: <b>{sign(dl)}{dl} cm</b> de largo · <b>{sign(dw)}{dw} cm</b> de ancho</>}
                    </p>

                    <div className={p.table} role="table" aria-label="Tabla de medidas">
                      <div className={`${p.row} ${p.rowHead}`} role="row">
                        <span role="columnheader">TALLE</span><span role="columnheader">ANCHO</span><span role="columnheader">LARGO</span>
                      </div>
                      {guideSizes.map((label) => (
                        <button
                          type="button"
                          key={label}
                          role="row"
                          className={`${p.row} ${size === label ? p.rowOn : ''}`}
                          aria-pressed={size === label}
                          onClick={() => setSize(label)}
                        >
                          <span role="cell">{label}</span><span role="cell">{MEASURES[label][0]}</span><span role="cell">{MEASURES[label][1]}</span>
                        </button>
                      ))}
                    </div>
                    <small className={p.note}>→ Todas las medidas están expresadas en centímetros</small>
                  </div>
                </div>
              </div>

              <div className={p.buy}>
                <input
                  className={p.qty}
                  type="number"
                  min={1}
                  max={20}
                  step={1}
                  value={quantity}
                  inputMode="numeric"
                  aria-label="Cantidad de productos"
                  onChange={(e) => setQuantity(Math.min(20, Math.max(1, Math.floor(Number(e.target.value) || 1))))}
                />
                <button className={p.cta} type="button" disabled={!sizeOptions.includes(size) || !cart || adding} onClick={async () => {
                  setAdding(true)
                  setCartMessage('')
                  try {
                    await update('add', product.slug, size, quantity)
                    setCartMessage('Añadido al carrito. Puedes seguir comprando o revisar tu carrito.')
                  } catch (error) {
                    setCartMessage(error instanceof Error ? error.message : 'No pudimos añadir el producto.')
                  } finally {
                    setAdding(false)
                  }
                }}>{adding ? 'Añadiendo…' : 'Añadir al carrito'}</button>
              </div>
              <p role="status">{cartMessage || (cartError ? 'No pudimos cargar el carrito. Recarga la página.' : '')}</p>
              {cartMessage.startsWith('Añadido') && <a href="/carrito">Ver carrito →</a>}
              <span className={p.srOnly} aria-live="polite">
                {size ? `Talle seleccionado: ${size}, ${quantity} unidad${quantity === 1 ? '' : 'es'}` : 'Elegí un talle para continuar'}
              </span>

              <GiftWindow />
              <StockWindow stock={stock} size={size} />
            </div>
          </div>
        </section>

        <StickerGiftSection />

        <div className={styles.marquees} aria-hidden="true">
          {[products.map((item) => item.name), tickerMessages].map((items, marqueeIndex) => (
            <div className={`${styles.marquee} ${marqueeIndex === 1 ? styles.marqueeRed : styles.marqueeInk}`} key={marqueeIndex}>
              <div className={styles.marqueeTrack}>
                {[0, 1].map((copy) => (
                  <div className={styles.marqueeGroup} key={copy}>
                    {items.map((item, index) => (
                      <span className={styles.marqueeToken} key={`${copy}-${index}`}>
                        {item}<span className={styles.marqueeMarker}>■</span>
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <section className={styles.catalog} aria-labelledby="more-products-title">
          <h2 className={styles.catalogTitle} id="more-products-title">Más poleras</h2>
          <div className={styles.catalogFloaters} aria-hidden="true">
            {Array.from({ length: 14 }, (_, index) => {
              const floater = products[index % products.length]
              return (
                <Image
                  key={`catalog-floater-${floater.slug}-${index}`}
                  src={floater.frontImage}
                  alt=""
                  width={220}
                  height={260}
                  className={styles.catalogFloater}
                  style={{
                    '--floater-left': `${6 + ((index * 17) % 88)}%`,
                    '--floater-size': `${60 + ((index * 29) % 121)}px`,
                    '--floater-duration': `${18 + ((index * 7) % 23)}s`,
                    '--floater-delay': `${-((index * 3.7) % 31)}s`,
                  } as CSSProperties}
                />
              )
            })}
          </div>
          <div className={styles.productGrid}>
            {products.map((item, index) => (
              <RodsquareProductCard
                key={item.slug}
                product={item}
                priority={index < 4}
                scrambleIndex={index}
                glowIndex={products.slice(0, index).filter((previous) => previous.shirtColor === 'black').length}
              />
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
      <RodsquareProductEffects />
    </div>
  )
}
