'use client'

import Image from 'next/image'
import { useState } from 'react'
import { ArrowLeft, ArrowUpRight, ShoppingBag, Trash2 } from 'lucide-react'
import { formatBob, productUrl } from '@/lib/products'
import { useCart } from '@/lib/use-cart'
import { RodsquareProductEffects, SiteFooter, SiteHeader } from './rodsquare-store'
import storeStyles from './rodsquare-store.module.css'
import styles from './cart.module.css'

export function CartPage() {
  const { cart, error, isLoading, update, refresh } = useCart()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function change(action: 'set' | 'remove', slug: string, size: string, quantity?: number) {
    setBusy(true)
    setMessage('')
    try {
      await update(action, slug, size, quantity)
      setMessage(action === 'remove' ? 'Producto eliminado del carrito.' : 'Cantidad actualizada.')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'No pudimos actualizar el carrito.')
    } finally {
      setBusy(false)
    }
  }

  const mailBody = cart ? [
    'Hola MEGACHIDO, quiero consultar por este pedido:', '',
    ...cart.items.map(({ product, size, quantity }) => `- ${product.name} / talle ${size} / ${quantity} unidad${quantity === 1 ? '' : 'es'} / ${formatBob(product.price * quantity)}`),
    '', `Subtotal referencial: ${formatBob(cart.total)}`, 'Quisiera conocer la disponibilidad, envío y opciones de pago.',
  ].join('\n') : ''
  const mailHref = `mailto:contacto@megachido.com?subject=${encodeURIComponent('Consulta de pedido MEGACHIDO')}&body=${encodeURIComponent(mailBody)}`

  return (
    <div className={`${storeStyles.storefront} ${styles.page}`}>
      <SiteHeader currentPage="cart" />
      <main className={styles.shell}>
        <a className={styles.back} href="/#tienda"><ArrowLeft size={16} aria-hidden="true" /> Seguir mirando</a>
        <div className={styles.headingRow}>
          <div><p className={styles.eyebrow}>MEGACHIDO / TU SELECCIÓN</p><h1>Tu carrito<span>.</span></h1></div>
          <p className={styles.count}>{cart ? `${cart.count} ${cart.count === 1 ? 'POLERA' : 'POLERAS'}` : 'CARRITO.EXE'}</p>
        </div>
        {isLoading ? <div className={styles.empty}>Cargando tu carrito…</div> : error ? (
          <div className={styles.empty}><h2>No pudimos cargar tu carrito.</h2><button type="button" onClick={() => refresh()}>Intentar de nuevo</button></div>
        ) : !cart?.items.length ? (
          <div className={styles.empty}><ShoppingBag size={36} aria-hidden="true" /><h2>Tu carrito está vacío.</h2><p>Encuentra tu próxima polera favorita en la tienda.</p><a className={styles.primary} href="/#tienda">Explorar poleras <ArrowUpRight size={18} aria-hidden="true" /></a></div>
        ) : (
          <div className={styles.layout}>
            <section className={styles.items} aria-label="Productos en tu carrito">
              <div className={styles.bar}><span>TUS POLERAS</span><span>01 / CARRITO.EXE</span></div>
              {cart.items.map(({ product, size, quantity }) => (
                <article className={styles.item} key={`${product.slug}-${size}`}>
                  <a href={productUrl(product.slug)} className={styles.image}><Image src={product.frontImage} alt={product.name} width={160} height={160} /></a>
                  <div className={styles.itemInfo}><a href={productUrl(product.slug)}><h2>{product.name}</h2></a><p>TALLE {size} / {product.shirtColor === 'black' ? 'NEGRA' : 'BLANCA'}</p><span>{formatBob(product.price)} c/u</span>
                    <div className={styles.itemActions}><div className={styles.quantity} aria-label={`Cantidad de ${product.name}, talle ${size}`}><button type="button" disabled={busy || quantity <= 1} aria-label={`Reducir cantidad de ${product.name}, talle ${size}`} onClick={() => change('set', product.slug, size, quantity - 1)}>−</button><span>{quantity}</span><button type="button" disabled={busy || quantity >= 20} aria-label={`Aumentar cantidad de ${product.name}, talle ${size}`} onClick={() => change('set', product.slug, size, quantity + 1)}>+</button></div><button type="button" disabled={busy} className={styles.remove} onClick={() => change('remove', product.slug, size)} aria-label={`Eliminar ${product.name}, talle ${size}`}><Trash2 size={15} aria-hidden="true" /> Eliminar</button></div>
                  </div>
                  <strong className={styles.itemTotal}>{formatBob(product.price * quantity)}</strong>
                </article>
              ))}
              <p className={styles.status} role="status">{message}</p>
            </section>
            <aside className={styles.summary} aria-labelledby="summary-title"><div className={styles.bar}><span>RESUMEN.EXE</span><span>×</span></div><div className={styles.summaryBody}><p className={styles.eyebrow}>CASI LISTO</p><h2 id="summary-title">Tu selección</h2><div className={styles.summaryLine}><span>Subtotal</span><strong>{formatBob(cart.total)}</strong></div><p className={styles.note}>Precios referenciales. Disponibilidad, envío y forma de pago se confirman al consultar.</p><a className={styles.primary} href={mailHref}>Consultar pedido <ArrowUpRight size={19} aria-hidden="true" /></a><p className={styles.mailNote}>Se abrirá tu aplicación de correo con el detalle de tu selección.</p></div></aside>
          </div>
        )}
      </main>
      <SiteFooter />
      <RodsquareProductEffects />
    </div>
  )
}
