export type ArtName =
  | 'cupcake' | 'grumpy' | 'kiss' | 'laugh' | 'munch'
  | 'shades' | 'shush' | 'treat' | 'whisk' | 'wink'

/** Background behind mascot art when there is no photo. */
export type Tone = 'pink' | 'rose' | 'checker' | 'cocoa'

export type CategoryId = string

/** Where an order is going: inside Bengaluru, or anywhere else in India. */
export type DeliveryArea = 'local' | 'outstation'

export type Courier = 'porter' | 'india_post'

/** What can carry a product. */
export type Vehicle = 'bike' | 'car'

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
  tags: string[]
  allergens: string[]
  weight: string
  isBestseller?: boolean
  isNew?: boolean
  isEggless?: boolean
  inStock: boolean
  /** May be sent by India Post to addresses outside Bengaluru. */
  postable: boolean
  /** "car" when a two-wheeler cannot carry it. */
  vehicle: Vehicle
  /** Fewest days between ordering and delivery. */
  leadTimeDays: number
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

/** The flat pricing fields apply inside Bengaluru. */
export interface StoreSettings extends PricingSettings {
  outstation: { deliveryFee: number; freeDeliveryAbove: number }
  codEnabled: boolean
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
  /** Paise added or removed so the total is a whole rupee. */
  rounding: number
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
  vehicle: Vehicle
  postable: boolean
}

export interface Delivery {
  /** Chosen by the kitchen after the order arrives. */
  courier: Courier | null
  /** Porter's tracking link. Empty until booked. */
  trackingUrl: string
  /** India Post consignment number. Empty until posted. */
  consignmentNumber: string
}

export interface Order {
  id: string
  /** ISO timestamp. */
  createdAt: string
  status: OrderStatus
  area: DeliveryArea
  customer: { name: string; phone: string; email: string }
  /** "state" is empty for Bengaluru addresses. */
  address: { line: string; city: string; state: string; pincode: string }
  /** Null for posted orders, which have no delivery date or time. */
  slot: { date: string; slotId: string; start: string; end: string } | null
  note: string
  payment: PaymentMethod
  lines: OrderLine[]
  totals: Totals
  delivery: Delivery
}
