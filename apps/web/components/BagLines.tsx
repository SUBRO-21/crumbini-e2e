'use client'

import { AnimatePresence, motion } from 'framer-motion'
import Link from 'next/link'
import { formatMoney } from '@crumbini/core'
import { Shot, Stepper, TrashIcon } from '@crumbini/ui'
import { useBagStore } from '@/lib/stores'
import type { PricedLine } from './StoreProvider'

export function BagLines({ lines, onNavigate }: { lines: PricedLine[]; onNavigate?: () => void }) {
  const setQuantity = useBagStore((s) => s.setQuantity)
  const remove = useBagStore((s) => s.remove)

  return (
    <ul className="cart-lines">
      <AnimatePresence initial={false}>
        {lines.map((line) => (
          <motion.li
            key={line.key}
            className="cart-line"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0, paddingBottom: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <Shot art={line.product.art} tone={line.product.tone} photo={line.product.photo} className="cart-line-thumb" />
            <div className="cart-line-info">
              <Link className="cart-line-name" href={`/product/${line.product.slug}`} onClick={onNavigate}>
                {line.product.name}
              </Link>
              {line.label && <span className="cart-line-sel">{line.label}</span>}
              {!line.product.inStock && <span className="field-error">Sold out today</span>}
              <div className="cart-line-actions">
                <Stepper value={line.quantity} label={line.product.name} onChange={(q) => setQuantity(line.key, q)} />
                <button
                  type="button"
                  className="link-btn"
                  aria-label={`Remove ${line.product.name}`}
                  onClick={() => remove(line.key)}
                >
                  <TrashIcon size={18} />
                </button>
              </div>
            </div>
            <span className="cart-line-price">{formatMoney(line.unitPrice * line.quantity)}</span>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}
