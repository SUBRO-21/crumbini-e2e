import { z } from 'zod'
import { deliveryArea, pricingFor } from './delivery'
import { MAX_QUANTITY, computeTotals, priceSelection } from './pricing'
import type { DeliveryArea, Order, OrderLine, Product, StoreSettings } from './types'
import { checkoutSchema, fieldErrors } from './validation'

/** What the browser may send. Prices, names and delivery rules are decided on the server. */
export const orderRequestSchema = z.object({
  details: z.object({
    name: z.string(), phone: z.string(), email: z.string(), address: z.string(), city: z.string(),
    state: z.string(), pincode: z.string(), date: z.string(), slotId: z.string(), note: z.string(),
    payment: z.string(),
  }),
  lines: z.array(z.object({
    productId: z.string().max(64),
    selections: z.record(z.string().max(64), z.string().max(64)),
    quantity: z.number().int().min(1).max(MAX_QUANTITY),
  })).min(1).max(60),
  /** The total the customer was shown. A different server total stops the order. */
  expectedTotal: z.number().int().nonnegative(),
  /** Repeating a request with the same key never creates a second order. */
  idempotencyKey: z.string().regex(/^[A-Za-z0-9_-]{16,64}$/),
})

export type OrderRequest = z.infer<typeof orderRequestSchema>

/** An order before it has been given a number and saved. */
export type OrderDraft = Omit<Order, 'id' | 'createdAt' | 'status' | 'delivery'>

export type OrderProblem =
  | { code: 'invalid'; message: string; fields: Record<string, string> }
  | { code: 'unavailable' | 'sold_out' | 'not_postable' | 'price_changed'; message: string }

export type BuildResult = { ok: true; draft: OrderDraft } | { ok: false; problem: OrderProblem }

/** Products that stop a bag being sent to this area. */
export function unpostableNames(
  products: readonly Pick<Product, 'name' | 'postable'>[],
  area: DeliveryArea,
): string[] {
  if (area === 'local') return []
  return [...new Set(products.filter((p) => !p.postable).map((p) => p.name))]
}

export function longestLeadTime(products: readonly Pick<Product, 'leadTimeDays'>[]): number {
  return products.reduce((most, p) => Math.max(most, p.leadTimeDays), 0)
}

/** Prices a request against the live catalogue. "products" holds only what is on the menu. */
export function buildOrder(
  request: OrderRequest,
  products: readonly Product[],
  settings: StoreSettings,
  now: Date,
): BuildResult {
  const refuse = (problem: OrderProblem): BuildResult => ({ ok: false, problem })

  const picked: { product: Product; line: OrderRequest['lines'][number] }[] = []
  for (const line of request.lines) {
    const product = products.find((p) => p.id === line.productId)
    if (!product) return refuse({ code: 'unavailable', message: 'Something in your bag is no longer on the menu.' })
    if (!product.inStock) return refuse({ code: 'sold_out', message: `${product.name} is sold out today.` })
    picked.push({ product, line })
  }

  const area = deliveryArea(request.details.pincode)
  const parsed = checkoutSchema(settings, now, {
    area, leadTimeDays: longestLeadTime(picked.map((p) => p.product)),
  }).safeParse(request.details)
  if (!parsed.success) {
    return refuse({ code: 'invalid', message: 'Please check your details.', fields: fieldErrors(parsed.error) })
  }
  const details = parsed.data

  const blocked = unpostableNames(picked.map((p) => p.product), area)
  if (blocked.length > 0) {
    return refuse({ code: 'not_postable', message: `Only available in Bengaluru: ${blocked.join(', ')}.` })
  }

  const lines: OrderLine[] = picked.map(({ product, line }) => {
    const priced = priceSelection(product, line.selections)
    return {
      productId: product.id, slug: product.slug, name: product.name, selectionLabel: priced.label,
      quantity: line.quantity, unitPrice: priced.unitPrice, art: product.art, tone: product.tone,
      ...(product.photo ? { photo: product.photo } : {}),
      vehicle: product.vehicle, postable: product.postable,
    }
  })
  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0)
  const totals = computeTotals(subtotal, pricingFor(settings, area))
  if (totals.total !== request.expectedTotal) {
    return refuse({ code: 'price_changed', message: 'Prices have changed. Check the new total and try again.' })
  }

  const slot = settings.slots.find((s) => s.id === details.slotId)
  return {
    ok: true,
    draft: {
      area,
      customer: { name: details.name, phone: details.phone, email: details.email },
      address: { line: details.address, city: details.city, state: details.state, pincode: details.pincode },
      slot: area === 'local' && slot
        ? { date: details.date, slotId: slot.id, start: slot.start, end: slot.end }
        : null,
      note: details.note,
      payment: details.payment,
      lines,
      totals,
    },
  }
}
