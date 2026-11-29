import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { relatedProducts } from '@crumbini/core'
import { ArrowLeftIcon, Badges, CareCard, Shot } from '@crumbini/ui'
import { BuyPanel } from '@/components/BuyPanel'
import { ProductCard } from '@/components/ProductCard'
import { Reveal } from '@/components/Reveal'
import { getProduct, getProducts } from '@/lib/data'

// Unknown slugs get a real 404 status. Part B, where products change at runtime, must revisit this.
export const dynamicParams = false

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: PageProps<'/product/[slug]'>): Promise<Metadata> {
  const product = await getProduct((await params).slug)
  return product ? { title: product.name, description: product.shortDescription } : { title: 'Not found' }
}

export default async function ProductPage({ params }: PageProps<'/product/[slug]'>) {
  const product = await getProduct((await params).slug)
  if (!product) notFound()
  const related = relatedProducts(product, await getProducts(), 6)

  return (
    <section className="section pdp">
      <div className="container">
        <Link href="/menu" className="back-link"><ArrowLeftIcon size={18} />Back to menu</Link>
        <div className="pdp-grid">
          <Shot art={product.art} tone={product.tone} photo={product.photo} alt={product.name} className="pdp-media" />
          <div className="pdp-info">
            <div className="pdp-badges"><Badges product={product} /></div>
            <h1 className="pdp-title">{product.name}</h1>
            <p className="pdp-desc">{product.description}</p>
            <BuyPanel
              key={product.id}
              product={{
                id: product.id, name: product.name, price: product.price,
                options: product.options, inStock: product.inStock,
              }}
            />
            <ul className="pdp-facts">
              <li><strong>Weight:</strong> {product.weight}</li>
              <li><strong>Contains:</strong> {product.allergens.join(', ')}</li>
            </ul>
            <CareCard />
          </div>
        </div>

        {related.length > 0 && (
          <Reveal>
            <h2 className="subhead">You might also crave</h2>
            <div className="product-grid">
              {related.map((other) => <ProductCard key={other.id} product={other} />)}
            </div>
          </Reveal>
        )}
      </div>
    </section>
  )
}
