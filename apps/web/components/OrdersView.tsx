'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState, type FormEvent } from 'react'
import { ORDER_STATUS_INFO, formatDeliveryDate, formatMoney, normaliseOrderId, type Order } from '@crumbini/core'
import { ArrowRightIcon, EmptyState, Shot } from '@crumbini/ui'
import { listOrders } from '@/lib/data/orders'
import { Field, fieldProps } from './Field'
import { Skeleton } from './Skeleton'

export function OrdersView() {
  const router = useRouter()
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [id, setId] = useState('')
  const [error, setError] = useState<string>()

  useEffect(() => {
    void listOrders().then(setOrders)
  }, [])

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    const wanted = normaliseOrderId(id)
    if (!wanted) return setError('Enter your order ID, for example MC-7K3F9QXA.')
    router.push(`/orders/${encodeURIComponent(wanted)}`)
  }

  return (
    <>
      <form className="lookup" onSubmit={onSubmit} noValidate>
        <Field id="order-id" label="Order ID" error={error}>
          <input
            className="input" autoComplete="off" autoCapitalize="characters" placeholder="MC-XXXXXXXX"
            {...fieldProps('order-id', error)}
            value={id}
            onChange={(e) => { setId(e.target.value); setError(undefined) }}
          />
        </Field>
        <button type="submit" className="btn btn-primary">Find my order</button>
      </form>

      {orders === null ? (
        <div className="subhead"><Skeleton rows={2} label="Loading your orders" /></div>
      ) : orders.length === 0 ? (
        <EmptyState art="munch" title="No orders yet" text="Once you order, you can follow it here from oven to doorstep.">
          <Link href="/menu" className="btn btn-primary">Place your first order</Link>
        </EmptyState>
      ) : (
        <>
          <h2 className="subhead">Recent orders on this device</h2>
          <ul className="order-list">
            {orders.map((order) => (
              <li key={order.id}>
                <Link href={`/orders/${order.id}`} className="order-row">
                  <div className="order-row-thumbs">
                    {order.lines.slice(0, 3).map((line, i) => (
                      <Shot key={i} art={line.art} tone={line.tone} photo={line.photo} />
                    ))}
                  </div>
                  <div className="order-row-info">
                    <strong>{order.id}</strong>
                    <span>{ORDER_STATUS_INFO[order.status].label} · {formatDeliveryDate(order.slot.date)}</span>
                  </div>
                  <span className="order-row-total">{formatMoney(order.totals.total)}</span>
                  <ArrowRightIcon className="order-row-arrow" />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}
