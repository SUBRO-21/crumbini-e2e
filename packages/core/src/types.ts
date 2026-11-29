export type ArtName =
  | 'cupcake' | 'grumpy' | 'kiss' | 'laugh' | 'munch'
  | 'shades' | 'shush' | 'treat' | 'whisk' | 'wink'

/** Background behind mascot art when there is no photo. */
export type Tone = 'pink' | 'rose' | 'checker' | 'cocoa'

export type CategoryId = 'cupcakes' | 'cookies' | 'cakes' | 'pastries' | 'brownies' | 'donuts'

export interface Category {
  id: CategoryId
  name: string
  blurb: string
  art: ArtName
  tone: Tone
}

export interface OptionChoice {
  id: string
  label: string
  /** Paise added to the base price. */
  priceDelta: number
}

export interface ProductOption {
  id: string
  name: string
  choices: OptionChoice[]
}

export interface Product {
  id: string
  slug: string
  name: string
  category: CategoryId
  /** Paise. */
  price: number
  shortDescription: string
  description: string
  /** Sample data. Never displayed. */
  rating: number
  /** Sample data. Never displayed. */
  reviews: number
  tags: string[]
  allergens: string[]
  weight: string
  isBestseller?: boolean
  isNew?: boolean
  isEggless?: boolean
  inStock: boolean
  options?: ProductOption[]
  art: ArtName
  tone: Tone
  photo?: string
}

/** Chosen choice id for each option group id. */
export type Selections = Record<string, string>

export interface DeliverySlot {
  id: string
  /** 24-hour "HH:MM". */
  start: string
  end: string
}

export interface PricingSettings {
  /** Paise. */
  deliveryFee: number
  /** Paise. Delivery is free at or above this subtotal. */
  freeDeliveryAbove: number
  taxPercent: number
}

export interface StoreSettings extends PricingSettings {
  cities: string[]
  slots: DeliverySlot[]
  /** How far ahead a delivery date may be picked, counted in Asia/Kolkata days. */
  preorderWindow: { minDaysAhead: number; maxDaysAhead: number }
  contact: {
    phone: string
    /** Digits only, with country code. */
    whatsapp: string
    email: string
    /** Handle without the "@". */
    instagram: string
  }
}

export interface Totals {
  subtotal: number
  discount: number
  delivery: number
  tax: number
  total: number
}

export type PaymentMethod = 'upi' | 'card' | 'cod'

export type OrderStatus =
  | 'placed' | 'baking' | 'packed' | 'out_for_delivery' | 'delivered' | 'cancelled'

export interface OrderLine {
  productId: string
  slug: string
  name: string
  selectionLabel: string
  quantity: number
  unitPrice: number
  art: ArtName
  tone: Tone
  photo?: string
}

export interface Order {
  id: string
  /** ISO timestamp. */
  createdAt: string
  status: OrderStatus
  customer: { name: string; phone: string; email: string }
  address: { line: string; city: string; pincode: string }
  slot: { date: string; slotId: string; start: string; end: string }
  note: string
  payment: PaymentMethod
  lines: OrderLine[]
  totals: Totals
}
