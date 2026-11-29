'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import {
  ORDER_STATUS_INFO, ORDER_STEPS, PAYMENT_METHODS, formatDeliveryDate, formatMoney, formatSlot, type Order,
} from '@crumbini/core'
import { Art, CheckIcon, EmptyState, OrderTotals } from '@crumbini/ui'
import { getOrder } from '@/lib/data/orders'
import { Skeleton } from './Skeleton'
import { useStore } from './StoreProvider'

export function OrderTracker({ id, fresh }: { id: string; fresh: boolean }) {
  const { settings } = useStore()
  const [order, setOrder] = useState<Order | null | undefined>(undefined)

  useEffect(() => {
    void getOrder(id).then(setOrder)
  }, [id])

  if (order === undefined) return <Skeleton rows={4} label="Finding your order" />

  if (order === null) {
    return (
      <EmptyState
        art="laugh" heading="h1" title="We can't find that order"
        text="Check the order ID in your confirmation email, or look through your recent orders."
      >
        <Link href="/orders" className="btn btn-primary">See my orders</Link>
      </EmptyState>
    )
  }

  const status = ORDER_STATUS_INFO[order.status]
  const current = (ORDER_STEPS as readonly string[]).indexOf(order.status)
  const payment = PAYMENT_METHODS.find((m) => m.id === order.payment)?.label

  return (
    <>
      {fresh && (
        <div className="fresh-banner" role="status">
          <strong>You&apos;ve got great taste!</strong>
          Order confirmed. A receipt is on its way to {order.customer.email}.
        </div>
      )}
      <p className="eyebrow">Order {order.id}</p>
      <h1 className="page-title">{status.label}</h1>
      <div className="split">
        <div className="card tracker">
          <div className="tracker-hero">
            <Art name={status.art} />
            {status.blurb && <p>{status.blurb}</p>}
          </div>
          {current >= 0 && (
            <ol className="tracker-steps">
              {ORDER_STEPS.map((step, i) => {
                // A delivered order has nothing left in progress.
                const done = i < current || (i === current && order.status === 'delivered')
                const isCurrent = i === current && !done
                return (
                  <li
                    key={step}
                    className={done ? 'is-done' : isCurrent ? 'is-current' : undefined}
                    aria-current={isCurrent ? 'step' : undefined}
                  >
                    <span className="tracker-dot" aria-hidden="true">{done ? <CheckIcon size={18} /> : i + 1}</span>
                    <span className="tracker-label">{ORDER_STATUS_INFO[step].label}</span>
                    {done && <span className="sr-only">(done)</span>}
                  </li>
                )
              })}
            </ol>
          )}
          <dl className="order-meta">
            <div>
              <dt>Delivering to</dt>
              <dd>{order.customer.name}, {order.address.line}, {order.address.city} {order.address.pincode}</dd>
            </div>
            <div>
              <dt>Slot</dt>
              <dd>{formatDeliveryDate(order.slot.date)}, {formatSlot(order.slot)}</dd>
            </div>
            <div>
              <dt>Payment</dt>
              <dd>{payment}</dd>
            </div>
            {order.note && (
              <div>
                <dt>Note for the baker</dt>
                <dd>{order.note}</dd>
              </div>
            )}
          </dl>
        </div>

        <aside className="card summary" aria-labelledby="box-title">
          <h2 id="box-title" className="summary-title">What&apos;s in the box</h2>
          <ul className="summary-lines">
            {order.lines.map((line, i) => (
              <li key={i}>
                <span>
                  {line.quantity} × {line.name}
                  {line.selectionLabel && <small>{line.selectionLabel}</small>}
                </span>
                <strong>{formatMoney(line.unitPrice * line.quantity)}</strong>
              </li>
            ))}
          </ul>
          <OrderTotals
            totals={order.totals}
            // The saved totals are final, so no "add more for free delivery" prompt.
            settings={{ ...settings, freeDeliveryAbove: 0 }}
          />
          <Link href="/menu" className="btn btn-block">Order something else</Link>
        </aside>
      </div>
    </>
  )
}
