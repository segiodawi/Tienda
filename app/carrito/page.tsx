import type { Metadata } from 'next'
import { CartPage } from '@/components/cart-page'

export const metadata: Metadata = { title: 'Tu carrito | MEGACHIDO', description: 'Revisa tus poleras y consulta tu pedido en MEGACHIDO.' }

export default function Page() {
  return <CartPage />
}
