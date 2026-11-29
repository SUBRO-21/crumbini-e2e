// Part A demo orders: kept in this browser only, with no payment and no kitchen.
// Part B replaces the bodies of these functions with calls to the backend.
import {
  computeTotals, createOrderId, normaliseOrderId, priceSelection,
  type CheckoutData, type Order, type StoreSettings,
} from '@crumbini/core'
import type { BagLine, CatalogItem } from '@/lib/types'

const KEY = 'crumbini-orders'
const KEEP = 20

function read(): Order[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(value) ? (value as Order[]) : []
  } catch {
    return []
  }
}

export async function placeOrder(
  details: CheckoutData,
  lines: BagLine[],
  catalog: CatalogItem[],
  settings: StoreSettings,
): Promise<Order> {
  const orderLines = lines.map((line) => {
    const product = catalog.find((p) => p.id === line.productId)
    if (!product) throw new Error('something in your bag is no longer on the menu')
    if (!product.inStock) throw new Error(`${product.name} is sold out today`)
    const priced = priceSelection(product, line.selections)
    return {
      productId: product.id, slug: product.slug, name: product.name, selectionLabel: priced.label,
      quantity: line.quantity, unitPrice: priced.unitPrice,
      art: product.art, tone: product.tone, photo: product.photo,
    }
  })
  if (orderLines.length === 0) throw new Error('your bag is empty')
  const slot = settings.slots.find((s) => s.id === details.slotId)
  if (!slot) throw new Error('that delivery slot is no longer available')

  const order: Order = {
    id: createOrderId(),
    createdAt: new Date().toISOString(),
    status: 'placed',
    customer: { name: details.name, phone: details.phone, email: details.email },
    address: { line: details.address, city: details.city, pincode: details.pincode },
    slot: { date: details.date, slotId: slot.id, start: slot.start, end: slot.end },
    note: details.note,
    payment: details.payment,
    lines: orderLines,
    totals: computeTotals(orderLines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0), settings),
  }
  try {
    localStorage.setItem(KEY, JSON.stringify([order, ...read()].slice(0, KEEP)))
  } catch {
    throw new Error('this browser is not letting us save it')
  }
  return order
}

export async function getOrder(id: string): Promise<Order | null> {
  const wanted = normaliseOrderId(id)
  return read().find((o) => o.id === wanted) ?? null
}

export async function listOrders(): Promise<Order[]> {
  return read()
}
