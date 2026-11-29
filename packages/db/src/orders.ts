import { createHash, randomBytes } from 'node:crypto'
import {
  COURIER_LABELS, ORDER_STATUS_INFO, advanceBlocker, buildOrder, canCancel, canChangeCourier, courierAllowed,
  courierWarnings, createOrderId, nextStatus, normaliseOrderId, normalisePhone, orderRequestSchema,
  storeSettings, type Courier, type Order, type OrderProblem, type OrderStatus,
} from '@crumbini/core'
import { getMenu } from './catalog'
import { collections, type OrderDoc } from './collections'
import { InputError, isDuplicate, parseInput } from './errors'

export type AdminOrder = Order & Pick<OrderDoc, 'trackingToken' | 'paymentStatus' | 'history'>

export function toOrder(doc: OrderDoc): Order {
  return {
    id: doc._id,
    createdAt: doc.createdAt.toISOString(),
    status: doc.status,
    area: doc.area,
    customer: doc.customer,
    address: doc.address,
    slot: doc.slot,
    note: doc.note,
    payment: doc.payment,
    lines: doc.lines,
    totals: doc.totals,
    delivery: doc.delivery,
  }
}

const toAdminOrder = (doc: OrderDoc): AdminOrder => ({
  ...toOrder(doc),
  trackingToken: doc.trackingToken,
  paymentStatus: doc.paymentStatus,
  history: doc.history,
})

export type PlaceResult =
  | { ok: true; number: string; token: string }
  | { ok: false; problem: OrderProblem }

/**
 * Creates an order at most once per idempotency key. Repeating the same request returns
 * the first order; the unique index settles two requests that arrive together.
 */
export async function placeOrder(input: unknown, now = new Date()): Promise<PlaceResult> {
  const request = parseInput(orderRequestSchema, input)
  const { idempotencyKey, ...content } = request
  const requestHash = createHash('sha256').update(JSON.stringify(content)).digest('hex')
  const { orders } = await collections()

  const earlier = async (): Promise<PlaceResult | null> => {
    const found = await orders.findOne({ idempotencyKey })
    if (!found) return null
    if (found.requestHash !== requestHash) {
      throw new InputError('This order was already sent with different details. Please try again.')
    }
    return { ok: true, number: found._id, token: found.trackingToken }
  }

  const repeat = await earlier()
  if (repeat) return repeat

  const { products } = await getMenu()
  const built = buildOrder(request, products, storeSettings, now)
  if (!built.ok) return built

  for (let attempt = 0; attempt < 5; attempt++) {
    const number = createOrderId()
    const token = randomBytes(32).toString('base64url')
    try {
      await orders.insertOne({
        _id: number,
        trackingToken: token,
        idempotencyKey,
        requestHash,
        ...built.draft,
        status: 'placed',
        paymentStatus: 'unpaid_demo',
        delivery: { courier: null, trackingUrl: '', consignmentNumber: '' },
        history: [{ at: now, event: 'Order placed', by: 'Customer' }],
        createdAt: now,
        updatedAt: now,
      })
      return { ok: true, number, token }
    } catch (error) {
      if (isDuplicate(error, 'idempotencyKey')) {
        const winner = await earlier()
        if (winner) return winner
      }
      // A repeated order number is rare; try another one.
      if (!isDuplicate(error, '_id')) throw error
    }
  }
  throw new Error('Could not find a free order number.')
}

const isToken = (value: unknown): value is string =>
  typeof value === 'string' && /^[A-Za-z0-9_-]{43}$/.test(value)

export async function getOrderByToken(token: string): Promise<Order | null> {
  if (!isToken(token)) return null
  const { orders } = await collections()
  const doc = await orders.findOne({ trackingToken: token })
  return doc ? toOrder(doc) : null
}

export interface OrderSummary {
  token: string
  order: Order
}

export async function getOrdersByTokens(tokens: unknown): Promise<OrderSummary[]> {
  const wanted = Array.isArray(tokens) ? tokens.filter(isToken).slice(0, 20) : []
  if (wanted.length === 0) return []
  const { orders } = await collections()
  const docs = await orders.find({ trackingToken: { $in: wanted } }).sort({ createdAt: -1 }).toArray()
  return docs.map((doc) => ({ token: doc.trackingToken, order: toOrder(doc) }))
}

/** An order number alone reveals nothing: the mobile number must match too. */
export async function findOrderToken(number: unknown, phone: unknown): Promise<string | null> {
  if (typeof number !== 'string' || typeof phone !== 'string') return null
  const { orders } = await collections()
  const doc = await orders.findOne(
    { _id: normaliseOrderId(number), 'customer.phone': normalisePhone(phone) },
    { projection: { trackingToken: 1 } },
  )
  return doc?.trackingToken ?? null
}

export type OrderFilter = 'open' | 'delivered' | 'cancelled'

const FILTERS: Record<OrderFilter, OrderStatus[]> = {
  open: ['placed', 'baking', 'packed', 'out_for_delivery'],
  delivered: ['delivered'],
  cancelled: ['cancelled'],
}

export async function listAdminOrders(filter: OrderFilter, limit = 200): Promise<AdminOrder[]> {
  const { orders } = await collections()
  const docs = await orders
    .find({ status: { $in: FILTERS[filter] } })
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray()
  return docs.map(toAdminOrder)
}

async function requireOrder(number: string): Promise<OrderDoc> {
  const { orders } = await collections()
  const doc = await orders.findOne({ _id: number })
  if (!doc) throw new InputError('That order does not exist.')
  return doc
}

export async function getAdminOrder(number: string): Promise<AdminOrder | null> {
  const { orders } = await collections()
  const doc = await orders.findOne({ _id: number })
  return doc ? toAdminOrder(doc) : null
}

const STALE = 'This order changed while you were looking at it. Check it and try again.'

/** Applies a change only if the order is still in the state the decision was based on. */
async function change(
  doc: OrderDoc,
  set: Partial<Pick<OrderDoc, 'status' | 'delivery'>>,
  event: string,
  by: string,
): Promise<void> {
  const { orders } = await collections()
  const now = new Date()
  const result = await orders.updateOne(
    { _id: doc._id, status: doc.status, updatedAt: doc.updatedAt },
    { $set: { ...set, updatedAt: now }, $push: { history: { at: now, event, by } } },
  )
  if (result.modifiedCount === 0) throw new InputError(STALE)
}

export async function advanceOrder(number: string, from: string, by: string): Promise<void> {
  const doc = await requireOrder(number)
  if (doc.status !== from) throw new InputError(STALE)
  const blocker = advanceBlocker(doc)
  const next = nextStatus(doc.status)
  if (blocker || !next) throw new InputError(blocker ?? 'This order has no next step.')
  await change(doc, { status: next }, ORDER_STATUS_INFO[next].label, by)
}

export async function cancelOrder(number: string, from: string, by: string): Promise<void> {
  const doc = await requireOrder(number)
  if (doc.status !== from) throw new InputError(STALE)
  if (!canCancel(doc.status)) throw new InputError('This order can no longer be cancelled.')
  await change(doc, { status: 'cancelled' }, 'Cancelled', by)
}

/**
 * Chooses who delivers. "acknowledged" confirms the person saw the warnings, such as
 * India Post being unable to meet a booked time slot.
 */
export async function setCourier(
  number: string,
  courier: Courier,
  by: string,
  { acknowledged = false }: { acknowledged?: boolean } = {},
): Promise<void> {
  const doc = await requireOrder(number)
  if (!canChangeCourier(doc.status)) throw new InputError('The courier can no longer be changed.')
  if (!(courier in COURIER_LABELS) || !courierAllowed(doc.area, courier)) {
    throw new InputError('That courier does not deliver to this address.')
  }
  if (courierWarnings(doc, courier).length > 0 && !acknowledged) {
    throw new InputError('Tick the box to confirm you have read the warning.')
  }
  if (doc.delivery.courier === courier) return
  // Tracking details belong to the old courier, so they are cleared.
  await change(
    doc,
    { delivery: { courier, trackingUrl: '', consignmentNumber: '' } },
    `Courier set to ${COURIER_LABELS[courier]}`,
    by,
  )
}

export async function setTracking(number: string, value: string, by: string): Promise<void> {
  const doc = await requireOrder(number)
  const { courier } = doc.delivery
  if (doc.status === 'cancelled') throw new InputError('This order is cancelled.')
  if (!courier) throw new InputError('Choose a courier first.')
  const delivery = { ...doc.delivery }
  const text = value.trim()
  if (courier === 'porter') {
    if (text && !isWebLink(text)) {
      throw new InputError('Paste the full Porter tracking link, starting with https://.')
    }
    delivery.trackingUrl = text
  } else {
    const consignment = text.replace(/\s+/g, '').toUpperCase()
    if (consignment && !/^[A-Z0-9]{8,20}$/.test(consignment)) {
      throw new InputError('Enter the consignment number: 8 to 20 letters and digits.')
    }
    delivery.consignmentNumber = consignment
  }
  await change(doc, { delivery }, text ? 'Tracking details saved' : 'Tracking details removed', by)
}

/** Only https, so a saved link can never run script in a customer's browser. */
function isWebLink(value: string): boolean {
  if (value.length > 500) return false
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}
