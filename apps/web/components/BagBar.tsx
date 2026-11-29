'use client'

import { usePathname } from 'next/navigation'
import { formatMoney } from '@crumbini/core'
import { BagIcon } from '@crumbini/ui'
import { useUiStore } from '@/lib/stores'
import { useBag } from './StoreProvider'

const HIDDEN_ON = ['/product', '/cart', '/checkout', '/orders']

/** The phone shortcut to the bag. CSS shows it at 700 px and below. */
export function BagBar() {
  const pathname = usePathname()
  const openDrawer = useUiStore((s) => s.openDrawer)
  const { count, subtotal } = useBag()
  if (count === 0 || HIDDEN_ON.some((path) => pathname.startsWith(path))) return null

  return (
    <button type="button" className="bag-bar" onClick={openDrawer} aria-haspopup="dialog">
      <strong>
        <BagIcon size={20} />
        View bag · {count} {count === 1 ? 'item' : 'items'}
      </strong>
      <span>{formatMoney(subtotal)}</span>
    </button>
  )
}
