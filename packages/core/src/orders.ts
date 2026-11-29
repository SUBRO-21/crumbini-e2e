import type { ArtName, OrderStatus, PaymentMethod } from './types'

/** The happy path, in order. "cancelled" sits outside it. */
export const ORDER_STEPS = [
  'placed', 'baking', 'packed', 'out_for_delivery', 'delivered',
] as const satisfies readonly OrderStatus[]

export const ORDER_STATUS_INFO: Record<OrderStatus, { label: string; blurb: string; art: ArtName }> = {
  placed: { label: 'Order placed', blurb: 'We got it! Ms. Crumbini is reading your order.', art: 'wink' },
  baking: { label: 'In the oven', blurb: 'Butter is melting, sugar is caramelising.', art: 'whisk' },
  packed: { label: 'Boxed with love', blurb: 'Ribbon tied. Sticker applied.', art: 'kiss' },
  out_for_delivery: { label: 'On the way', blurb: 'Your crumbs are zooming over.', art: 'shades' },
  delivered: { label: 'Delivered', blurb: 'Life happened. Now eat crumbs.', art: 'munch' },
  cancelled: { label: 'Cancelled', blurb: '', art: 'grumpy' },
}

export const PAYMENT_METHODS: readonly { id: PaymentMethod; label: string; hint: string }[] = [
  { id: 'upi', label: 'UPI', hint: 'GPay, PhonePe, Paytm' },
  { id: 'card', label: 'Card', hint: 'Credit or debit' },
  { id: 'cod', label: 'Cash on delivery', hint: 'Pay the rider' },
]

// No 0/O or 1/I, so an ID survives being read out or retyped.
const ID_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'

export function createOrderId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8))
  return 'MC-' + Array.from(bytes, (b) => ID_ALPHABET[b % ID_ALPHABET.length]).join('')
}

export function normaliseOrderId(value: string): string {
  return value.trim().replace(/^#/, '').replace(/\s+/g, '').toUpperCase()
}
