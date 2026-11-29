'use client'

import Link from 'next/link'
import { EmptyState, OrderTotals } from '@crumbini/ui'
import { BagLines } from './BagLines'
import { Skeleton } from './Skeleton'
import { useBag, useStore } from './StoreProvider'

export function CartView() {
  const { settings } = useStore()
  const { lines, totals, hydrated } = useBag()

  if (!hydrated) return <Skeleton rows={3} label="Loading your bag" />

  if (lines.length === 0) {
    return (
      <EmptyState art="grumpy" title="Your box is empty" text="Nothing in here yet. Our fan faves are a great place to start.">
        <Link href="/menu" className="btn btn-primary">Browse the menu</Link>
      </EmptyState>
    )
  }

  return (
    <div className="split">
      <div className="card"><BagLines lines={lines} /></div>
      <aside className="card summary" aria-labelledby="summary-title">
        <h2 id="summary-title" className="summary-title">Order summary</h2>
        <OrderTotals totals={totals} settings={settings} />
        <Link href="/checkout" className="btn btn-primary btn-block">Go to checkout</Link>
        <Link href="/menu" className="btn btn-block">Keep shopping</Link>
      </aside>
    </div>
  )
}
