import type { Metadata } from 'next'
import type { Order } from '@crumbini/core'
import { OrderTracker } from '@/components/OrderTracker'
import { adminFetch } from '@/lib/api'

export const metadata: Metadata = {
  title: 'Your order',
  description: 'Follow your Ms. Crumbini order from oven to doorstep.',
  robots: { index: false },
  // The address of this page is the key to the order, so it is never passed on.
  referrer: 'no-referrer',
}

async function findOrder(token: string): Promise<Order | null> {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return null
  const response = await adminFetch(`/orders/${token}`)
  if (response.status === 404) return null
  if (!response.ok) throw new Error('The order could not be loaded.')
  return ((await response.json()) as { order: Order }).order
}

export default async function OrderPage({ params, searchParams }: PageProps<'/orders/[token]'>) {
  const { token } = await params
  const order = await findOrder(token)
  const fresh = (await searchParams).new === '1'
  return (
    <div className="container page-narrow">
      <OrderTracker order={order} token={token} fresh={fresh} />
    </div>
  )
}
