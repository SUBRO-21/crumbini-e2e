import type { Metadata } from 'next'
import Link from 'next/link'
import {
  COURIER_LABELS, ORDER_STATUS_INFO, formatDeliveryDate, formatMoney, formatSlot,
} from '@crumbini/core'
import { listAdminOrders, type OrderFilter } from '@crumbini/db'
import { AutoRefresh } from '@/components/AutoRefresh'
import { requireAdmin } from '@/lib/auth'
import { kitchenStamp } from '@/lib/dates'

export const metadata: Metadata = { title: 'Orders' }

const VIEWS: { id: OrderFilter; label: string; empty: string }[] = [
  { id: 'open', label: 'Open', empty: 'No open orders. New ones appear here on their own.' },
  { id: 'delivered', label: 'Delivered', empty: 'No delivered orders yet.' },
  { id: 'cancelled', label: 'Cancelled', empty: 'No cancelled orders.' },
]

export default async function OrdersPage({ searchParams }: PageProps<'/'>) {
  await requireAdmin()
  const wanted = (await searchParams).view
  const view = VIEWS.find((v) => v.id === wanted) ?? VIEWS[0]!
  const orders = await listAdminOrders(view.id)

  return (
    <>
      <AutoRefresh />
      <div className="page-head">
        <h1>Orders</h1>
        <span className="muted">Refreshes every 30 seconds</span>
      </div>
      <nav className="tabs" aria-label="Order status">
        {VIEWS.map((v) => (
          <Link
            key={v.id} className="chip" aria-current={v.id === view.id ? 'page' : undefined}
            href={v.id === 'open' ? '/' : `/?view=${v.id}`}
          >
            {v.label}
          </Link>
        ))}
      </nav>
      {orders.length === 0 ? (
        <p className="card">{view.empty}</p>
      ) : (
        <ul className="rows">
          {orders.map((order) => (
            <li key={order.id}>
              <Link href={`/orders/${order.id}`} className="row">
                <span>
                  <strong>{order.id}</strong> · {order.customer.name}
                  <small>Placed {kitchenStamp(order.createdAt)}</small>
                </span>
                <span>
                  {order.slot
                    ? `${formatDeliveryDate(order.slot.date)}, ${formatSlot(order.slot)}`
                    : `Post to ${order.address.city}`}
                  <small>{order.area === 'local' ? 'Bengaluru' : 'Outside Bengaluru'}</small>
                </span>
                <span>
                  <span className="tag">{ORDER_STATUS_INFO[order.status].label}</span>
                  <small>
                    {order.delivery.courier
                      ? COURIER_LABELS[order.delivery.courier]
                      : <span className="tag tag-alert">No courier chosen</span>}
                  </small>
                </span>
                <span>
                  <strong>{formatMoney(order.totals.total)}</strong>
                  <small>Unpaid (demo)</small>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
