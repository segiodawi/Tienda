'use client'

import useSWR from 'swr'
import type { StoreProduct } from '@/lib/products'

export type CartItem = { product: StoreProduct; size: string; quantity: number }
export type Cart = { items: CartItem[]; total: number; count: number }

async function fetchCart(url: string): Promise<Cart> {
  const result = await fetch(url)
  const body = await result.json()
  if (!result.ok) throw new Error(body.error || 'No pudimos cargar el carrito.')
  return body
}

export function useCart() {
  const { data, error, isLoading, mutate } = useSWR<Cart>('/api/cart', fetchCart, { revalidateOnFocus: true })
  const update = async (action: 'add' | 'set' | 'remove', slug: string, size: string, quantity?: number) => {
    const result = await fetch('/api/cart', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, slug, size, quantity }),
    })
    const body = await result.json()
    if (!result.ok) throw new Error(body.error || 'No pudimos actualizar el carrito.')
    await mutate(body, { revalidate: false })
  }
  return { cart: data, error, isLoading, update, refresh: mutate }
}
