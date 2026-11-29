import type { Binary } from 'mongodb'
import type { Category, Order, PartyEnquiry, Product } from '@crumbini/core'
import { getDb } from './client'

export type CategoryDoc = Omit<Category, 'id'> & {
  _id: string
  sortOrder: number
  archived: boolean
  createdAt: Date
  updatedAt: Date
}

export type ProductDoc = Omit<Product, 'id' | 'photo' | 'options'> & {
  _id: string
  options: NonNullable<Product['options']>
  photoId: string | null
  sortOrder: number
  archived: boolean
  createdAt: Date
  updatedAt: Date
}

export interface PhotoDoc {
  /** SHA-256 of the bytes, so a photo URL never changes meaning. */
  _id: string
  data: Binary
  contentType: string
  bytes: number
  createdAt: Date
}

export interface HistoryEntry {
  at: Date
  event: string
  by: string
}

export type OrderDoc = Omit<Order, 'id' | 'createdAt'> & {
  /** The order number, for example "MC-7K3F9QXA". */
  _id: string
  /** Long random secret in the customer's tracking link. */
  trackingToken: string
  idempotencyKey: string
  requestHash: string
  /** No payment gateway is connected yet. */
  paymentStatus: 'unpaid_demo'
  history: HistoryEntry[]
  createdAt: Date
  updatedAt: Date
}

export type EnquiryDoc = PartyEnquiry & { createdAt: Date }

export interface SubscriberDoc {
  /** Lower-cased email address. */
  _id: string
  createdAt: Date
}

export interface AdminDoc {
  _id: string
  email: string
  role: 'owner'
  passwordHash: string
  /** Encrypted with APP_SECRET. Empty only for the local test account. */
  totpSecret: string
  /** The newest code time-step already used, so a code works once. */
  lastTotpStep: number
  createdAt: Date
}

export interface SessionDoc {
  /** SHA-256 of the cookie value; the value itself is never stored. */
  _id: string
  adminId: string
  expiresAt: Date
}

export interface RateDoc {
  _id: string
  count: number
  expiresAt: Date
}

export async function collections() {
  const db = await getDb()
  return {
    categories: db.collection<CategoryDoc>('categories'),
    products: db.collection<ProductDoc>('products'),
    photos: db.collection<PhotoDoc>('photos'),
    orders: db.collection<OrderDoc>('orders'),
    enquiries: db.collection<EnquiryDoc>('partyEnquiries'),
    subscribers: db.collection<SubscriberDoc>('subscribers'),
    admins: db.collection<AdminDoc>('admins'),
    sessions: db.collection<SessionDoc>('sessions'),
    rateLimits: db.collection<RateDoc>('rateLimits'),
  }
}
