import type { Metadata } from 'next'
import { normaliseOrderId } from '@crumbini/core'
import { OrderTracker } from '@/components/OrderTracker'

export const metadata: Metadata = {
  title: 'Your order',
  description: 'Follow your Ms. Crumbini order from oven to doorstep.',
  robots: { index: false },
}

/** A hand-typed address with a stray "%" should read as "not found", not crash. */
function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export default async function OrderPage({ params, searchParams }: PageProps<'/orders/[id]'>) {
  const id = normaliseOrderId(safeDecode((await params).id))
  const fresh = (await searchParams).new === '1'
  return (
    <div className="container page-narrow">
      <OrderTracker key={id} id={id} fresh={fresh} />
    </div>
  )
}
