import Link from 'next/link'
import { formatMoney, type Product } from '@crumbini/core'
import { Badges, Shot } from '@crumbini/ui'
import { AddButton } from './AddButton'

export function ProductCard({ product, heading: Heading = 'h3' }: { product: Product; heading?: 'h2' | 'h3' }) {
  const href = `/product/${product.slug}`
  return (
    <article className="product-card">
      {/* The title below is the real link; this one only widens the click target. */}
      <Link href={href} className="product-card-media" tabIndex={-1} aria-hidden="true">
        <Shot art={product.art} tone={product.tone} photo={product.photo} />
        {!product.inStock && <span className="product-card-soldout">Sold out today</span>}
      </Link>
      <div className="product-card-badges"><Badges product={product} /></div>
      <div className="product-card-body">
        <Heading className="product-card-title"><Link href={href}>{product.name}</Link></Heading>
        <p className="product-card-desc">{product.shortDescription}</p>
        {!product.inStock && <p className="sr-only">Sold out today</p>}
        <div className="product-card-foot">
          <span className="price">{formatMoney(product.price)}</span>
          <AddButton productId={product.id} name={product.name} disabled={!product.inStock} />
        </div>
      </div>
    </article>
  )
}
