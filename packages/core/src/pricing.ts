import type { PricingSettings, Product, Selections, Totals } from './types'

export const MIN_QUANTITY = 1
export const MAX_QUANTITY = 50

export function clampQuantity(value: number): number {
  if (!Number.isFinite(value)) return MIN_QUANTITY
  return Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, Math.trunc(value)))
}

type Priceable = Pick<Product, 'price' | 'options'>

/** The first choice of every option group. */
export function defaultSelections(product: Priceable): Selections {
  return priceSelection(product).selections
}

export interface PricedSelection {
  /** Complete and valid: unknown or missing choices fall back to the default. */
  selections: Selections
  unitPrice: number
  /** For example "Box of 4". Empty when the product has no options. */
  label: string
}

export function priceSelection(product: Priceable, wanted: Selections = {}): PricedSelection {
  const selections: Selections = {}
  const labels: string[] = []
  let unitPrice = product.price
  for (const group of product.options ?? []) {
    const choice = group.choices.find((c) => c.id === wanted[group.id]) ?? group.choices[0]
    if (!choice) continue
    selections[group.id] = choice.id
    labels.push(choice.label)
    unitPrice += choice.priceDelta
  }
  return { selections, unitPrice, label: labels.join(', ') }
}

/** Stable identity of a bag line: the product plus its choices. */
export function lineKey(productId: string, selections: Selections): string {
  const parts = Object.keys(selections).sort().map((k) => `${k}=${selections[k]}`)
  return [productId, ...parts].join('|')
}

export function computeTotals(subtotal: number, settings: PricingSettings, discount = 0): Totals {
  const applied = Math.min(Math.max(discount, 0), subtotal)
  const delivery =
    subtotal === 0 || subtotal >= settings.freeDeliveryAbove ? 0 : settings.deliveryFee
  // Tax applies to the discounted subtotal; delivery is untaxed.
  const tax = Math.round(((subtotal - applied) * settings.taxPercent) / 100)
  const exact = subtotal - applied + delivery + tax
  // Charged in whole rupees, so the amount shown and the amount paid always match.
  const total = Math.round(exact / 100) * 100
  return { subtotal, discount: applied, delivery, tax, rounding: total - exact, total }
}

/** Paise still needed for free delivery; zero once reached. */
export function amountToFreeDelivery(subtotal: number, settings: PricingSettings): number {
  return Math.max(0, settings.freeDeliveryAbove - subtotal)
}
