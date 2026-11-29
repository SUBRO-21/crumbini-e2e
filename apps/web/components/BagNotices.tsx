'use client'

import { useMemo } from 'react'
import { formatMoney, priceSelection } from '@crumbini/core'
import { useBagStore } from '@/lib/stores'
import type { SeenPrice } from '@/lib/types'
import { useStore } from './StoreProvider'

/** Says what changed on the menu since things were added to the saved bag. */
export function BagNotices() {
  const { catalog, hydrated, menuAvailable } = useStore()
  const stored = useBagStore((s) => s.lines)
  const acknowledge = useBagStore((s) => s.acknowledge)

  const { changes, current } = useMemo(() => {
    const changes: string[] = []
    const current = new Map<string, SeenPrice>()
    for (const line of stored) {
      const product = catalog.find((p) => p.id === line.productId)
      if (!product) {
        changes.push(`${line.seen?.name ?? 'A treat'} is no longer on the menu, so it is not in your bag.`)
        continue
      }
      const { unitPrice } = priceSelection(product, line.selections)
      current.set(line.key, { name: product.name, unitPrice })
      if (line.seen && line.seen.unitPrice !== unitPrice) {
        changes.push(`${product.name} is now ${formatMoney(unitPrice)} (was ${formatMoney(line.seen.unitPrice)}).`)
      }
    }
    return { changes, current }
  }, [stored, catalog])

  if (!hydrated || !menuAvailable || changes.length === 0) return null

  return (
    <div className="notice" role="status">
      <p><strong>Your bag has changed</strong></p>
      <ul>{changes.map((change, i) => <li key={i}>{change}</li>)}</ul>
      <button type="button" className="btn btn-sm" onClick={() => acknowledge(current)}>Got it</button>
    </div>
  )
}
