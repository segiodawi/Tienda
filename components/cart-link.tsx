'use client'

import { ShoppingCart } from 'lucide-react'
import { useCart } from '@/lib/use-cart'
import styles from './cart.module.css'

export function CartLink({ current = false }: { current?: boolean }) {
  const { cart } = useCart()
  return <a href="/carrito" aria-current={current ? 'page' : undefined} className={styles.cartLink} aria-label={`Carrito${cart ? `, ${cart.count} productos` : ''}`}><ShoppingCart size={18} aria-hidden="true" />{cart && cart.count > 0 ? <b>{cart.count}</b> : null}</a>
}
