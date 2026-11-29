import type { Metadata } from 'next'
import { OrdersView } from '@/components/OrdersView'

export const metadata: Metadata = { title: 'Track your order', description: 'Follow your Ms. Crumbini order from oven to doorstep.' }

export default function OrdersPage() {
  return (
    <div className="container page-narrow">
      <p className="eyebrow">Where are my crumbs?</p>
      <h1 className="page-title">Track your order</h1>
      <OrdersView />
    </div>
  )
}
