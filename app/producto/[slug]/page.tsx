import { notFound } from 'next/navigation'
import { RodsquareProductDetail } from '@/components/rodsquare-product-detail'
import { products } from '@/lib/products'

type ProductPageProps = {
  params: Promise<{ slug: string }>
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params
  const product = products.find((item) => item.slug === slug)

  if (!product) notFound()

  return <RodsquareProductDetail product={product} />
}
