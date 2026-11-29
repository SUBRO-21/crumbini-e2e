import type { Metadata } from 'next'
import Link from 'next/link'
import { filterProducts, parseProductFilters } from '@crumbini/core'
import { EmptyState, PageHero } from '@crumbini/ui'
import { MenuToolbar } from '@/components/MenuToolbar'
import { ProductCard } from '@/components/ProductCard'
import { getCategories, getProducts } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Menu',
  description: 'Cupcakes, cookies, cakes, pastries, brownies and donuts, baked to order by Ms. Crumbini.',
}

export default async function MenuPage({ searchParams }: PageProps<'/menu'>) {
  const [categories, products] = await Promise.all([getCategories(), getProducts()])
  const filters = parseProductFilters(await searchParams, categories.map((c) => c.id))
  const results = filterProducts(products, filters)

  return (
    <>
      <PageHero
        eyebrow="The menu"
        title="Pick your craving"
        lead="For every mood, from “treat yourself” to “it's been a week”."
        art="treat"
      />
      <div className="container menu-wrap">
        <MenuToolbar categories={categories.map(({ id, name }) => ({ id, name }))} filters={filters} />
        <h2 className="sr-only">Treats</h2>
        <p className="sr-only" role="status">{results.length} {results.length === 1 ? 'treat' : 'treats'} shown</p>
        {results.length > 0 ? (
          <div className="product-grid">
            {results.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        ) : (
          <EmptyState
            art="grumpy"
            title="No crumbs match that"
            text="Try a different search or clear your filters. There's something sweet here for you."
          >
            <Link href="/menu" className="btn btn-primary" scroll={false}>Clear filters</Link>
          </EmptyState>
        )}
      </div>
    </>
  )
}
