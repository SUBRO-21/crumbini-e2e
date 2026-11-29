import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  COURIER_LABELS, ORDER_STATUS_INFO, PAYMENT_METHODS, advanceBlocker, canCancel, canChangeCourier,
  formatDeliveryDate, formatMoney, formatSlot, nextStatus, normaliseOrderId,
} from '@crumbini/core'
import { getAdminOrder } from '@crumbini/db'
import { ActionForm } from '@/components/ActionForm'
import { CopyButton } from '@/components/CopyButton'
import { CourierForm } from '@/components/CourierForm'
import { requireAdmin } from '@/lib/auth'
import { kitchenStamp } from '@/lib/dates'
import { cancel, chooseCourier, moveOn, saveTracking } from './actions'

export const metadata: Metadata = { title: 'Order' }

export default async function OrderPage({ params }: PageProps<'/orders/[number]'>) {
  await requireAdmin()
  const order = await getAdminOrder(normaliseOrderId((await params).number))
  if (!order) notFound()

  const { delivery } = order
  const next = nextStatus(order.status)
  const blocker = next ? advanceBlocker(order) : null
  const address = [order.address.line, order.address.city, order.address.state, order.address.pincode]
    .filter(Boolean)
    .join(', ')
  const storefront = process.env.STOREFRONT_URL?.replace(/\/$/, '') || 'http://localhost:3000'
  const payment = PAYMENT_METHODS.find((m) => m.id === order.payment)?.label

  const facts: [string, string][] = [
    ['Customer', order.customer.name],
    ['Mobile', order.customer.phone],
    ['Email', order.customer.email],
    ['Address', address],
    ['Pincode', order.address.pincode],
    ["Customer's tracking link", `${storefront}/orders/${order.trackingToken}`],
  ]

  return (
    <>
      <p><Link href="/" className="text-link">Back to orders</Link></p>
      <div className="page-head">
        <h1>{order.id}</h1>
        <span>
          <span className="tag">{ORDER_STATUS_INFO[order.status].label}</span>{' '}
          <span className="tag tag-alert">Unpaid (demo)</span>
        </span>
      </div>

      <div className="order-layout">
        <div className="stack">
          <section className="card stack" aria-labelledby="box-title">
            <h2 id="box-title">What to bake</h2>
            <p>
              {order.slot
                ? <>For <strong>{formatDeliveryDate(order.slot.date)}, {formatSlot(order.slot)}</strong></>
                : <>To be posted. No delivery date was promised.</>}
            </p>
            <ul className="lines">
              {order.lines.map((line, i) => (
                <li key={i}>
                  <span>
                    <strong>{line.quantity} × {line.name}</strong>
                    {line.selectionLabel && <small>{line.selectionLabel}</small>}
                    {line.vehicle === 'car' && <small>Needs a car</small>}
                  </span>
                  <span>{formatMoney(line.unitPrice * line.quantity)}</span>
                </li>
              ))}
            </ul>
            {order.note && <p className="warning">Note for the baker: {order.note}</p>}
            <dl className="sums">
              <div><dt>Subtotal</dt><dd>{formatMoney(order.totals.subtotal)}</dd></div>
              <div><dt>Delivery</dt><dd>{formatMoney(order.totals.delivery)}</dd></div>
              <div><dt>Taxes</dt><dd>{formatMoney(order.totals.tax)}</dd></div>
              {order.totals.rounding !== 0 && (
                <div><dt>Rounding</dt><dd>{formatMoney(order.totals.rounding)}</dd></div>
              )}
              <div><dt>Total ({payment}, not charged)</dt><dd>{formatMoney(order.totals.total)}</dd></div>
            </dl>
          </section>

          <section className="card stack" aria-labelledby="send-title">
            <h2 id="send-title">Where it goes</h2>
            <dl className="facts">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                  <dd><CopyButton value={value} label={label.toLowerCase()} /></dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="card stack" aria-labelledby="history-title">
            <h2 id="history-title">History</h2>
            <ul className="lines">
              {order.history.map((entry, i) => (
                <li key={i}>
                  <span>{entry.event}<small>{entry.by}</small></span>
                  <span>{kitchenStamp(entry.at)}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="stack">
          <section className="card stack" aria-labelledby="status-title">
            <h2 id="status-title">Status</h2>
            {next ? (
              blocker ? <p>{blocker}</p> : (
                <ActionForm
                  key={order.status} primary
                  submit={`Mark as “${ORDER_STATUS_INFO[next].label}”`}
                  action={moveOn.bind(null, order.id, order.status)}
                />
              )
            ) : (
              <p>This order is {ORDER_STATUS_INFO[order.status].label.toLowerCase()}.</p>
            )}
            {canCancel(order.status) && (
              <ActionForm
                submit="Cancel this order"
                confirm={`Cancel order ${order.id} for ${order.customer.name}? This cannot be undone.`}
                action={cancel.bind(null, order.id, order.status)}
              />
            )}
          </section>

          <section className="card stack" aria-labelledby="courier-title">
            <h2 id="courier-title">Delivery option</h2>
            {canChangeCourier(order.status) ? (
              <CourierForm
                order={{ area: order.area, slot: order.slot, lines: order.lines, delivery }}
                action={chooseCourier.bind(null, order.id)}
              />
            ) : (
              <p>{delivery.courier ? COURIER_LABELS[delivery.courier] : 'None chosen'} (can no longer change)</p>
            )}
          </section>

          {delivery.courier && order.status !== 'cancelled' && (
            <section className="card stack" aria-labelledby="tracking-title">
              <h2 id="tracking-title">Tracking</h2>
              <p className="muted">
                {delivery.courier === 'porter'
                  ? 'Book in the Porter app, then paste the tracking link here.'
                  : 'Post the parcel, then enter the consignment number here.'}
              </p>
              <ActionForm
                key={delivery.courier} className="stack" primary submit="Save tracking"
                action={saveTracking.bind(null, order.id)}
              >
                <div className="field">
                  <label htmlFor="tracking">
                    {delivery.courier === 'porter' ? 'Porter tracking link' : 'India Post consignment number'}
                  </label>
                  <input
                    id="tracking" name="tracking" className="input" autoComplete="off"
                    defaultValue={delivery.courier === 'porter' ? delivery.trackingUrl : delivery.consignmentNumber}
                  />
                </div>
              </ActionForm>
            </section>
          )}
        </div>
      </div>
    </>
  )
}
